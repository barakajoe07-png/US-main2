"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MemoryArchiveSection = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const lucide_react_1 = require("lucide-react");
const canvas_confetti_1 = __importDefault(require("canvas-confetti"));
const editorialMedia_1 = require("../../utils/editorialMedia");
const audioEngine_1 = require("../../utils/audioEngine");
const UserIdentityContext_1 = require("../../context/UserIdentityContext");
const PrintPrimitives_1 = require("./PrintPrimitives");
const CATEGORY_COLORS = {
    late_night: { bg: 'bg-[#D9F944]', text: 'text-[#181513]', border: 'border-[#c5e838]' },
    bed_peace: { bg: 'bg-[#8E3542]', text: 'text-white', border: 'border-[#752a35]' },
    adventure: { bg: 'bg-[#2B50AA]', text: 'text-white', border: 'border-[#22418e]' },
    inside_joke: { bg: 'bg-[#C85A32]', text: 'text-white', border: 'border-[#ab4823]' },
    milestone: { bg: 'bg-[#E8982C]', text: 'text-white', border: 'border-[#ca811f]' },
};
const MemoryArchiveSection = ({ memories, onChangeMemories, onPlayTrack, }) => {
    const [viewMode, setViewMode] = (0, react_1.useState)('wheel');
    const [selectedCategory, setSelectedCategory] = (0, react_1.useState)('all');
    const [selectedAuthor, setSelectedAuthor] = (0, react_1.useState)('all');
    const [searchQuery, setSearchQuery] = (0, react_1.useState)('');
    // Active Lightbox Modal state
    const [activeMemory, setActiveMemory] = (0, react_1.useState)(null);
    const [isGrainActive, setIsGrainActive] = (0, react_1.useState)(true);
    const [vibeRead, setVibeRead] = (0, react_1.useState)(null);
    const [isReadingVibe, setIsReadingVibe] = (0, react_1.useState)(false);
    (0, react_1.useEffect)(() => {
        setVibeRead(null);
    }, [activeMemory?.id]);
    // Optical Loupe & Messy Collage Table State
    const [archiveLoupe, setArchiveLoupe] = (0, react_1.useState)({ active: false, x: 0, y: 0, relX: 50, relY: 50, src: '', label: '' });
    const [collageLayout, setCollageLayout] = (0, react_1.useState)({});
    const [draggingCollage, setDraggingCollage] = (0, react_1.useState)(null);
    const topZRef = (0, react_1.useRef)(20);
    const handleRunVibeRead = async (mem) => {
        setIsReadingVibe(true);
        setVibeRead(null);
        try {
            const res = await fetch('/api/ai/vibe-read', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    description: `${mem.title}. ${mem.story} (Category: ${mem.category}, Author: ${mem.author})`,
                }),
            });
            const data = await res.json();
            if (data?.caption)
                setVibeRead(data);
        }
        catch {
            // ignore offline
        }
        setIsReadingVibe(false);
    };
    // Bouncy zoom animation state for wheel tap
    const [zoomingCardId, setZoomingCardId] = (0, react_1.useState)(null);
    const [newCommentText, setNewCommentText] = (0, react_1.useState)('');
    const { identity, profile } = (0, UserIdentityContext_1.useUserIdentity)();
    // Add Memory Modal state
    const [isAddModalOpen, setIsAddModalOpen] = (0, react_1.useState)(false);
    const [newTitle, setNewTitle] = (0, react_1.useState)('');
    const [newStory, setNewStory] = (0, react_1.useState)('');
    const [newAuthor, setNewAuthor] = (0, react_1.useState)(identity);
    const [newCategory, setNewCategory] = (0, react_1.useState)('milestone');
    const [newTrack, setNewTrack] = (0, react_1.useState)('bed_peace_vibe');
    const [newImageUrl, setNewImageUrl] = (0, react_1.useState)('');
    const [isGeneratingStory, setIsGeneratingStory] = (0, react_1.useState)(false);
    // Window resize detection for responsive 3D geometry
    const [isMobile, setIsMobile] = (0, react_1.useState)(() => {
        if (typeof window !== 'undefined')
            return window.innerWidth < 640;
        return false;
    });
    (0, react_1.useEffect)(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 640);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);
    // Filtering
    const filteredMemories = (0, react_1.useMemo)(() => {
        return memories.filter((m) => {
            if (selectedCategory !== 'all' && m.category !== selectedCategory)
                return false;
            if (selectedAuthor !== 'all' && m.author !== selectedAuthor)
                return false;
            if (searchQuery.trim()) {
                const q = searchQuery.toLowerCase();
                const inTitle = m.title.toLowerCase().includes(q);
                const inStory = m.story.toLowerCase().includes(q);
                const inTrack = (m.associatedTrack || '').toLowerCase().includes(q);
                if (!inTitle && !inStory && !inTrack)
                    return false;
            }
            return true;
        });
    }, [memories, selectedCategory, selectedAuthor, searchQuery]);
    // =========================================================================
    // RESPONSIVE TOUCH & ROTATIONAL 3D PHOTO WHEEL ENGINE
    // =========================================================================
    const [wheelRotation, setWheelRotation] = (0, react_1.useState)(0);
    const [activeWheelIndex, setActiveWheelIndex] = (0, react_1.useState)(0);
    const [isAutoRotating, setIsAutoRotating] = (0, react_1.useState)(true);
    const [isHovered, setIsHovered] = (0, react_1.useState)(false);
    const [isInteracting, setIsInteracting] = (0, react_1.useState)(false);
    const totalCount = filteredMemories.length;
    const anglePerItem = totalCount > 0 ? 360 / totalCount : 36;
    // Dynamic 3D Radius: calculated to comfortably arc all photos around the viewer
    const wheelRadius = isMobile
        ? Math.max(240, Math.round(totalCount * 14))
        : Math.max(380, Math.round(totalCount * 22));
    // Sync active index with wheel rotation
    (0, react_1.useEffect)(() => {
        if (totalCount === 0)
            return;
        const normalized = ((-wheelRotation % 360) + 360) % 360;
        const nearestIndex = Math.round(normalized / anglePerItem) % totalCount;
        setActiveWheelIndex(nearestIndex);
    }, [wheelRotation, totalCount, anglePerItem]);
    // Gentle auto-rotation when not interacting, hovered, or in modal
    (0, react_1.useEffect)(() => {
        if (viewMode !== 'wheel' ||
            !isAutoRotating ||
            totalCount === 0 ||
            isInteracting ||
            isHovered ||
            activeMemory !== null ||
            zoomingCardId !== null) {
            return;
        }
        let animationFrameId;
        let lastTime = performance.now();
        const animate = (time) => {
            const delta = time - lastTime;
            lastTime = time;
            // Smooth continuous orbit (~4.5 deg per second)
            setWheelRotation((prev) => prev - delta * 0.0075);
            animationFrameId = requestAnimationFrame(animate);
        };
        animationFrameId = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(animationFrameId);
    }, [viewMode, isAutoRotating, totalCount, isInteracting, isHovered, activeMemory, zoomingCardId]);
    // Mouse drag handling (desktop)
    const isPointerDownRef = (0, react_1.useRef)(false);
    const dragStartXRef = (0, react_1.useRef)(0);
    const currentRotationRef = (0, react_1.useRef)(0);
    const handlePointerDown = (e) => {
        if (e.pointerType === 'touch')
            return; // let touch events handle mobile cleanly
        isPointerDownRef.current = true;
        setIsInteracting(true);
        dragStartXRef.current = e.clientX;
        currentRotationRef.current = wheelRotation;
        e.target.setPointerCapture(e.pointerId);
    };
    const handlePointerMove = (e) => {
        if (!isPointerDownRef.current || e.pointerType === 'touch')
            return;
        const deltaX = e.clientX - dragStartXRef.current;
        setWheelRotation(currentRotationRef.current + deltaX * 0.28);
    };
    const handlePointerUp = (e) => {
        if (!isPointerDownRef.current || e.pointerType === 'touch')
            return;
        isPointerDownRef.current = false;
        setIsInteracting(false);
        try {
            e.target.releasePointerCapture(e.pointerId);
        }
        catch { }
        if (totalCount > 0) {
            const nearestAngle = Math.round(wheelRotation / anglePerItem) * anglePerItem;
            setWheelRotation(nearestAngle);
        }
    };
    // Dedicated Mobile Touch Swipe Handling (prevents freezing vertical scroll!)
    const touchStartXRef = (0, react_1.useRef)(0);
    const touchStartYRef = (0, react_1.useRef)(0);
    const touchStartRotationRef = (0, react_1.useRef)(0);
    const handleTouchStart = (e) => {
        setIsInteracting(true);
        touchStartXRef.current = e.touches[0].clientX;
        touchStartYRef.current = e.touches[0].clientY;
        touchStartRotationRef.current = wheelRotation;
    };
    const handleTouchMove = (e) => {
        const dx = e.touches[0].clientX - touchStartXRef.current;
        const dy = e.touches[0].clientY - touchStartYRef.current;
        // Only intercept if user is clearly swiping horizontally
        if (Math.abs(dx) > Math.abs(dy) + 5) {
            // 0.38 sensitivity on mobile for snappy thumb swipe
            setWheelRotation(touchStartRotationRef.current + dx * 0.38);
        }
    };
    const handleTouchEnd = (e) => {
        setIsInteracting(false);
        const dx = e.changedTouches[0].clientX - touchStartXRef.current;
        if (Math.abs(dx) > 30) {
            // Snap to previous or next
            if (dx > 0) {
                rotateStep('prev');
            }
            else {
                rotateStep('next');
            }
        }
        else if (totalCount > 0) {
            const nearestAngle = Math.round(wheelRotation / anglePerItem) * anglePerItem;
            setWheelRotation(nearestAngle);
        }
    };
    const rotateToItem = (idx) => {
        const targetAngle = -idx * anglePerItem;
        setWheelRotation(targetAngle);
        setActiveWheelIndex(idx);
    };
    const rotateStep = (dir) => {
        const step = dir === 'prev' ? anglePerItem : -anglePerItem;
        setWheelRotation((prev) => prev + step);
    };
    // Tap handler to smoothly bring photo to center focus and open with bouncy zoom
    const handleCardTap = (mem, idx) => {
        // 1. Smoothly rotate item to front center
        const targetAngle = -idx * anglePerItem;
        setWheelRotation(targetAngle);
        setActiveWheelIndex(idx);
        // 2. Trigger bouncy floating focus animation
        setZoomingCardId(mem.id);
        // 3. Open focused lightbox
        setTimeout(() => {
            setActiveMemory(mem);
            setZoomingCardId(null);
        }, 440);
    };
    // Keyboard navigation for lightbox
    (0, react_1.useEffect)(() => {
        if (!activeMemory)
            return;
        const handleKeyDown = (e) => {
            if (e.key === 'Escape')
                setActiveMemory(null);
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
    const handleLike = (id, e) => {
        e?.stopPropagation();
        onChangeMemories((prev) => prev.map((m) => (m.id === id ? { ...m, likes: m.likes + 1 } : m)));
        (0, canvas_confetti_1.default)({
            particleCount: 25,
            spread: 45,
            origin: { y: 0.7 },
            colors: ['#D9F944', '#8E3542', '#C85A32'],
        });
    };
    // Add Comment handler (syncs to server store so AI & both partners see it)
    const [aiCommentingId, setAiCommentingId] = (0, react_1.useState)(null);
    const handleAddComment = () => {
        if (!activeMemory || !newCommentText.trim())
            return;
        const textVal = newCommentText.trim();
        const newComment = {
            id: `cmt_${Date.now()}`,
            text: textVal,
            createdAt: 'Just now',
        };
        onChangeMemories((prev) => prev.map((m) => m.id === activeMemory.id
            ? { ...m, comments: [...(m.comments || []), newComment] }
            : m));
        setActiveMemory((prev) => prev
            ? { ...prev, comments: [...(prev.comments || []), newComment] }
            : null);
        setNewCommentText('');
        fetch(`/api/server-memories/${activeMemory.id}/comment`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: textVal }),
        }).catch(() => { });
    };
    const handleAskBestieToComment = async () => {
        if (!activeMemory || aiCommentingId)
            return;
        setAiCommentingId(activeMemory.id);
        try {
            const res = await fetch(`/api/server-memories/${activeMemory.id}/ai-enrich`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ mode: 'both' }),
            });
            const data = await res.json();
            if (res.ok && data.memory) {
                onChangeMemories((prev) => prev.map((m) => (m.id === data.memory.id ? data.memory : m)));
                setActiveMemory(data.memory);
            }
        }
        catch { }
        setAiCommentingId(null);
    };
    // Create Memory handler
    const handleCreateMemory = (e) => {
        e.preventDefault();
        if (!newTitle.trim())
            return;
        const trackObj = audioEngine_1.PLAYLIST.find((t) => t.id === newTrack);
        const newMem = {
            id: `pol_${Date.now()}`,
            title: newTitle.trim(),
            story: newStory.trim() || 'A quiet moment worth keeping forever.',
            date: new Date().toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
            }),
            imageUrl: newImageUrl.trim() || editorialMedia_1.EDITORIAL_PHOTOS.sundayEmbrace,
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
    return ((0, jsx_runtime_1.jsx)("div", { className: "relative min-h-screen w-full max-w-full bg-[#F3EFE6] text-[#141413] py-6 sm:py-10 overflow-x-hidden", children: (0, jsx_runtime_1.jsxs)("div", { className: "relative z-10 max-w-7xl mx-auto px-3 sm:px-6 lg:px-10 space-y-8 sm:space-y-10", children: [(0, jsx_runtime_1.jsxs)("div", { className: "border-b-2 border-[#141413] pb-6 space-y-4", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-col lg:flex-row lg:items-end justify-between gap-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "space-y-2", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center gap-2", children: [(0, jsx_runtime_1.jsxs)("span", { className: "text-[10px] font-mono tracking-widest uppercase px-2.5 py-0.5 rounded-full bg-[#141413] text-[#D9F044] font-bold", children: ["VOLUME 08 // THE ARCHIVE \u00B7 001\u2014", String(memories.length).padStart(3, '0')] }), (0, jsx_runtime_1.jsx)("span", { className: "text-[10px] font-mono text-[#A84735] tracking-widest uppercase font-bold", children: "6 ARCHIVAL FORMATS" })] }), (0, jsx_runtime_1.jsx)("h1", { className: "font-display text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-[#141413] leading-[0.92]", children: "The Memory Archive" }), (0, jsx_runtime_1.jsx)("p", { className: "text-sm text-[#33312B] max-w-xl leading-relaxed font-serif italic", children: "Quiet mornings, birthday flowers, and late nights preserved across silver gelatin & print." })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center gap-2", children: [(0, jsx_runtime_1.jsx)("div", { className: "flex flex-wrap items-center bg-[#FAF7F2] p-1 border border-[#141413]", children: [
                                                { id: 'wheel', label: 'Photo Wheel', icon: lucide_react_1.RotateCcw },
                                                { id: 'collage', label: 'Collage Table', icon: lucide_react_1.SlidersHorizontal },
                                                { id: 'masonry', label: 'Masonry', icon: lucide_react_1.Grid },
                                                { id: 'filmstrip', label: 'Filmstrip', icon: lucide_react_1.Film },
                                                { id: 'timeline', label: 'Timeline', icon: lucide_react_1.Calendar },
                                                { id: 'contact', label: 'Contact Sheet', icon: lucide_react_1.Layers },
                                            ].map((vm) => {
                                                const Icon = vm.icon;
                                                const isActive = viewMode === vm.id;
                                                return ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setViewMode(vm.id), className: `px-3 py-1.5 text-xs font-mono font-bold flex items-center gap-1.5 pressable cursor-pointer ${isActive
                                                        ? 'bg-[#141413] text-[#D9F044]'
                                                        : 'text-[#4A423D] hover:text-[#141413] hover:bg-[#EFE9DA]'}`, children: [(0, jsx_runtime_1.jsx)(Icon, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { className: "hidden sm:inline", children: vm.label })] }, vm.id));
                                            }) }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setIsAddModalOpen(true), className: "px-4 py-2 bg-[#8E3542] hover:bg-[#6c2832] text-white text-xs font-mono font-bold flex items-center gap-1.5 pressable cursor-pointer border border-[#141413]", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Plus, { size: 14 }), (0, jsx_runtime_1.jsx)("span", { children: "Add Memory" })] })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "pt-4 border-t border-[#141413]/20 flex flex-wrap items-center justify-between gap-4 text-xs font-mono", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center gap-1.5 sm:gap-2", children: [(0, jsx_runtime_1.jsx)("span", { className: "text-[#827C70] uppercase text-[10px] tracking-wider font-bold", children: "CATEGORY:" }), ['all', 'late_night', 'bed_peace', 'adventure', 'inside_joke', 'milestone'].map((cat) => {
                                            const isSel = selectedCategory === cat;
                                            const colorMeta = CATEGORY_COLORS[cat] || { bg: 'bg-[#141413]', text: 'text-[#D9F044]' };
                                            return ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setSelectedCategory(cat), className: `px-3 py-1 rounded-full text-xs font-bold pressable cursor-pointer capitalize ${isSel
                                                    ? `${colorMeta.bg} ${colorMeta.text} border border-[#141413]`
                                                    : 'bg-[#FAF7F2] text-[#33312B] border border-[#141413]/30 hover:border-[#141413]'}`, children: cat.replace('_', ' ') }, cat));
                                        })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "relative", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Search, { size: 13, className: "absolute left-2.5 top-1/2 -translate-y-1/2 text-[#827C70]" }), (0, jsx_runtime_1.jsx)("input", { type: "text", placeholder: "Search memories...", value: searchQuery, onChange: (e) => setSearchQuery(e.target.value), className: "pl-8 pr-3 py-1.5 border border-[#141413]/35 bg-white text-xs text-[#141413] placeholder-[#827C70] focus:outline-none focus:border-[#8E3542] w-36 sm:w-48" })] }), (0, jsx_runtime_1.jsxs)("select", { value: selectedAuthor, onChange: (e) => setSelectedAuthor(e.target.value), className: "px-3 py-1.5 border border-[#141413]/35 bg-white text-xs font-bold text-[#141413] focus:outline-none cursor-pointer", children: [(0, jsx_runtime_1.jsx)("option", { value: "all", children: "All Authors" }), (0, jsx_runtime_1.jsx)("option", { value: "Mr. Slappy", children: "Mr. Slappy" }), (0, jsx_runtime_1.jsx)("option", { value: "Mrs. Slappy", children: "Mrs. Slappy" }), (0, jsx_runtime_1.jsx)("option", { value: "Both", children: "Both" })] })] })] })] }), viewMode === 'wheel' && ((0, jsx_runtime_1.jsxs)("div", { className: "space-y-6", children: [(0, jsx_runtime_1.jsxs)("div", { onPointerDown: handlePointerDown, onPointerMove: handlePointerMove, onPointerUp: handlePointerUp, onTouchStart: handleTouchStart, onTouchMove: handleTouchMove, onTouchEnd: handleTouchEnd, onMouseEnter: () => setIsHovered(true), onMouseLeave: () => setIsHovered(false), className: "relative w-full h-[520px] sm:h-[580px] overflow-hidden bg-[#141413] border-2 border-[#141413] select-none touch-pan-y cursor-grab active:cursor-grabbing flex flex-col items-center justify-between p-4 sm:p-6 pb-20 sm:pb-6 shadow-2xl", style: { perspective: isMobile ? '750px' : '1100px' }, children: [(0, jsx_runtime_1.jsx)("div", { className: "pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(217,249,68,0.08)_0%,transparent_70%)]" }), (0, jsx_runtime_1.jsxs)("div", { className: "relative z-30 w-full flex items-center justify-between gap-2 text-[10px] font-mono text-white/80", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)("span", { className: `w-2 h-2 rounded-full ${isAutoRotating && !isHovered && !isInteracting ? 'bg-[#D9F044]' : 'bg-white/40'}` }), (0, jsx_runtime_1.jsxs)("span", { className: "font-bold tracking-wider text-white", children: ["3D MEMORY CYLINDER // ", activeWheelIndex + 1, " OF ", totalCount] })] }), (0, jsx_runtime_1.jsx)("div", { className: "flex items-center gap-2", children: (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: (e) => {
                                                    e.stopPropagation();
                                                    setIsAutoRotating((p) => !p);
                                                }, className: `px-2.5 py-1 rounded-full text-[9px] font-mono font-bold tracking-wider transition-colors cursor-pointer border ${isAutoRotating && !isHovered && !isInteracting
                                                    ? 'bg-[#D9F044]/20 border-[#D9F044] text-[#D9F044]'
                                                    : 'bg-white/10 border-white/20 text-white/70 hover:text-white'}`, children: isAutoRotating && !isHovered && !isInteracting ? 'AUTO-SPIN: ACTIVE' : 'AUTO-SPIN: PAUSED' }) })] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: (e) => {
                                        e.stopPropagation();
                                        rotateStep('prev');
                                    }, className: "absolute left-2.5 top-1/2 -translate-y-1/2 z-30 p-2.5 sm:p-3 rounded-full bg-black/70 hover:bg-black text-white border border-white/25 pressable cursor-pointer shadow-xl", "aria-label": "Previous Memory", children: (0, jsx_runtime_1.jsx)(lucide_react_1.ChevronLeft, { size: 18 }) }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: (e) => {
                                        e.stopPropagation();
                                        rotateStep('next');
                                    }, className: "absolute right-2.5 top-1/2 -translate-y-1/2 z-30 p-2.5 sm:p-3 rounded-full bg-black/70 hover:bg-black text-white border border-white/25 pressable cursor-pointer shadow-xl", "aria-label": "Next Memory", children: (0, jsx_runtime_1.jsx)(lucide_react_1.ChevronRight, { size: 18 }) }), (0, jsx_runtime_1.jsx)("div", { className: "relative my-auto w-[170px] sm:w-[240px] h-[255px] sm:h-[330px] transition-transform duration-300 ease-out", style: {
                                        transformStyle: 'preserve-3d',
                                        transform: `translateZ(-${wheelRadius}px) rotateY(${wheelRotation}deg)`,
                                    }, children: filteredMemories.map((mem, idx) => {
                                        const itemAngle = idx * anglePerItem;
                                        const isCurrent = idx === activeWheelIndex;
                                        const isZooming = zoomingCardId === mem.id;
                                        const imgSrc = (0, editorialMedia_1.resolveEditorialMemoryPhoto)(mem.id, mem.imageUrl);
                                        const colorMeta = CATEGORY_COLORS[mem.category] || { bg: 'bg-[#D9F944]', text: 'text-[#181513]' };
                                        return ((0, jsx_runtime_1.jsxs)("div", { onClick: (e) => {
                                                e.stopPropagation();
                                                handleCardTap(mem, idx);
                                            }, className: `absolute inset-0 overflow-hidden cursor-pointer shadow-2xl flex flex-col justify-end p-3.5 text-white transition-[transform,filter,border-color] duration-300 ease-out ${isZooming ? 'animate-bounce-zoom ring-4 ring-[#D9F944]' : ''}`, style: {
                                                transform: `rotateY(${itemAngle}deg) translateZ(${wheelRadius}px) scale(${isCurrent ? 1.04 : 0.94})`,
                                                borderColor: isCurrent ? '#D9F944' : 'rgba(255,255,255,0.18)',
                                                borderWidth: isCurrent ? '2px' : '1px',
                                                boxShadow: isCurrent
                                                    ? '0 0 40px rgba(217,249,68,0.3), 0 25px 50px rgba(0,0,0,0.75)'
                                                    : '0 10px 25px -10px rgba(0,0,0,0.8)',
                                                filter: isCurrent ? 'brightness(1.05)' : 'brightness(0.60) saturate(0.75)',
                                            }, children: [(0, jsx_runtime_1.jsx)("img", { src: imgSrc, alt: mem.title, className: "absolute inset-0 w-full h-full object-cover pointer-events-none transition-transform duration-500 ease-out hover:scale-105" }), (0, jsx_runtime_1.jsx)("div", { className: "absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent pointer-events-none" }), (0, jsx_runtime_1.jsxs)("div", { className: "relative z-10 space-y-1", children: [(0, jsx_runtime_1.jsx)("span", { className: `text-[8px] font-mono tracking-widest uppercase font-extrabold px-1.5 py-0.5 ${colorMeta.bg} ${colorMeta.text}`, children: mem.category.replace('_', ' ') }), (0, jsx_runtime_1.jsx)("div", { className: "text-[9px] font-mono tracking-wider text-white/80 pt-0.5", children: mem.date }), (0, jsx_runtime_1.jsx)("div", { className: "font-display text-sm font-bold truncate", children: mem.title })] })] }, mem.id));
                                    }) }), (0, jsx_runtime_1.jsxs)("div", { className: "relative z-20 w-full flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-white/70", children: [(0, jsx_runtime_1.jsx)("div", { className: "flex items-center gap-1.5 overflow-x-auto max-w-full py-1", children: filteredMemories.map((_, i) => ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => rotateToItem(i), className: `h-2 rounded-full transition-[width,background-color] duration-200 cursor-pointer ${activeWheelIndex === i
                                                    ? 'w-6 bg-[#D9F044]'
                                                    : 'w-2 bg-white/30 hover:bg-white/60'}`, "aria-label": `Jump to photo ${i + 1}` }, i))) }), activeFocusMemory && ((0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-3", children: [(0, jsx_runtime_1.jsxs)("span", { className: "font-display italic text-[#FAF7F2] truncate max-w-[180px] sm:max-w-xs text-xs", children: ["\u201C", activeFocusMemory.title, "\u201D"] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => handleCardTap(activeFocusMemory, activeWheelIndex), className: "px-3.5 py-1 rounded-full bg-[#D9F044] text-[#141413] font-bold text-xs hover:bg-white pressable cursor-pointer shadow-md flex items-center gap-1", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Eye, { size: 12 }), (0, jsx_runtime_1.jsx)("span", { children: "OPEN" })] })] }))] })] }), activeFocusMemory && ((0, jsx_runtime_1.jsxs)("div", { className: "p-5 sm:p-6 bg-[#FAF7F2] border-2 border-[#141413] border-l-4 border-l-[#8E3542] shadow-lg flex flex-col md:flex-row items-center justify-between gap-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "space-y-2 max-w-xl", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2 text-xs font-mono text-[#827C70]", children: [(0, jsx_runtime_1.jsx)("span", { className: "uppercase text-[#8E3542] font-extrabold px-2 py-0.5 bg-[#8E3542]/10", children: activeFocusMemory.category.replace('_', ' ') }), (0, jsx_runtime_1.jsx)("span", { children: "\u2022" }), (0, jsx_runtime_1.jsx)("span", { children: activeFocusMemory.date }), (0, jsx_runtime_1.jsx)("span", { children: "\u2022" }), (0, jsx_runtime_1.jsxs)("span", { children: ["BY ", activeFocusMemory.author.toUpperCase()] })] }), (0, jsx_runtime_1.jsx)("h3", { className: "font-display text-2xl font-bold tracking-tight text-[#141413]", children: activeFocusMemory.title }), (0, jsx_runtime_1.jsx)("p", { className: "text-sm text-[#33312B] leading-relaxed font-serif italic", children: activeFocusMemory.story })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-3 shrink-0", children: [activeFocusMemory.associatedTrack && ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => onPlayTrack('bed_peace_vibe'), className: "px-3.5 py-2 bg-[#141413] text-white text-xs font-mono flex items-center gap-1.5 hover:bg-[#8E3542] pressable cursor-pointer", title: "Play memory associated track", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Disc3, { size: 13, className: "animate-spin text-[#D9F044]" }), (0, jsx_runtime_1.jsx)("span", { children: activeFocusMemory.associatedTrack })] })), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => handleLike(activeFocusMemory.id), className: "px-3.5 py-2 bg-white border border-[#141413] text-[#8E3542] hover:bg-[#FAF7F2] text-xs font-mono font-bold flex items-center gap-1.5 pressable cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Heart, { size: 13, fill: "#8E3542" }), (0, jsx_runtime_1.jsx)("span", { children: activeFocusMemory.likes })] })] })] }))] })), viewMode === 'masonry' && ((0, jsx_runtime_1.jsx)("div", { className: "columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6", children: filteredMemories.map((mem) => {
                        const imgSrc = (0, editorialMedia_1.resolveEditorialMemoryPhoto)(mem.id, mem.imageUrl);
                        const colorMeta = CATEGORY_COLORS[mem.category] || { bg: 'bg-[#8E3542]', text: 'text-white' };
                        return ((0, jsx_runtime_1.jsxs)("div", { onClick: () => setActiveMemory(mem), className: "break-inside-avoid p-4 bg-[#FAF7F2] border-2 border-[#141413] shadow-md hover:shadow-xl transition-shadow duration-200 cursor-pointer group space-y-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "relative overflow-hidden bg-[#141413] border border-[#141413]/25", children: [(0, jsx_runtime_1.jsx)("img", { src: imgSrc, alt: mem.title, className: "w-full h-auto object-cover group-hover:scale-105 transition-transform duration-300 ease-out" }), (0, jsx_runtime_1.jsx)("div", { className: "absolute top-2 left-2", children: (0, jsx_runtime_1.jsx)("span", { className: `px-2 py-0.5 text-[9px] font-mono font-bold uppercase shadow-sm ${colorMeta.bg} ${colorMeta.text}`, children: mem.category.replace('_', ' ') }) }), (0, jsx_runtime_1.jsx)("div", { className: "absolute top-2 right-2 px-2 py-0.5 bg-black/75 text-white text-[10px] font-mono", children: mem.date })] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-1", children: [(0, jsx_runtime_1.jsxs)("div", { className: "text-[10px] font-mono uppercase text-[#827C70] font-bold tracking-wider", children: ["BY ", mem.author.toUpperCase()] }), (0, jsx_runtime_1.jsx)("h3", { className: "font-display text-lg font-bold text-[#141413] group-hover:text-[#A84735] transition-colors", children: mem.title }), (0, jsx_runtime_1.jsx)("p", { className: "text-xs text-[#33312B] line-clamp-3 leading-relaxed font-serif italic", children: mem.story })] }), (0, jsx_runtime_1.jsxs)("div", { className: "pt-2 flex items-center justify-between border-t border-dashed border-[#141413]/25 text-xs font-mono text-[#827C70]", children: [(0, jsx_runtime_1.jsxs)("span", { className: "flex items-center gap-1 text-[#8E3542] font-bold", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Heart, { size: 12, fill: "#8E3542" }), (0, jsx_runtime_1.jsx)("span", { children: mem.likes })] }), (0, jsx_runtime_1.jsx)("span", { className: "group-hover:text-[#141413] font-bold flex items-center gap-1", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Maximize2, { size: 12 }) })] })] }, mem.id));
                    }) })), viewMode === 'filmstrip' && ((0, jsx_runtime_1.jsxs)("div", { className: "p-6 bg-[#141413] text-[#F3EFE6] border-2 border-[#141413] space-y-6 shadow-2xl", children: [(0, jsx_runtime_1.jsx)("div", { className: "flex items-center justify-between text-xs font-mono text-white/65 border-b border-white/15 pb-3", children: (0, jsx_runtime_1.jsxs)("span", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Film, { size: 15, className: "text-[#D9F044]" }), (0, jsx_runtime_1.jsx)("span", { className: "font-bold", children: "35MM CONTINUOUS NEGATIVE STRIP // KODAK 400" })] }) }), (0, jsx_runtime_1.jsx)("div", { className: "overflow-x-auto py-4 flex items-stretch gap-6 no-scrollbar touch-pan-x", children: filteredMemories.map((mem, i) => {
                                const imgSrc = (0, editorialMedia_1.resolveEditorialMemoryPhoto)(mem.id, mem.imageUrl);
                                return ((0, jsx_runtime_1.jsxs)("div", { onClick: () => setActiveMemory(mem), className: "w-72 shrink-0 bg-black p-3.5 border border-white/25 shadow-2xl space-y-3 cursor-pointer group hover:border-[#D9F044] transition-colors", children: [(0, jsx_runtime_1.jsx)("div", { className: "flex justify-between px-1", children: [...Array(6)].map((_, idx) => ((0, jsx_runtime_1.jsx)("div", { className: "w-2.5 h-3 bg-white/20" }, idx))) }), (0, jsx_runtime_1.jsxs)("div", { className: "relative h-48 overflow-hidden bg-neutral-900", children: [(0, jsx_runtime_1.jsx)("img", { src: imgSrc, alt: mem.title, className: "w-full h-full object-cover transition-transform group-hover:scale-105 duration-300 ease-out" }), (0, jsx_runtime_1.jsxs)("div", { className: "absolute bottom-1 right-1 text-[9px] font-mono text-white/75 bg-black/75 px-1", children: ["#", String(i + 1).padStart(2, '0'), "A"] })] }), (0, jsx_runtime_1.jsx)("div", { className: "flex justify-between px-1", children: [...Array(6)].map((_, idx) => ((0, jsx_runtime_1.jsx)("div", { className: "w-2.5 h-3 bg-white/20" }, idx))) }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-1 pt-1", children: [(0, jsx_runtime_1.jsx)("div", { className: "font-display text-sm font-bold text-white truncate", children: mem.title }), (0, jsx_runtime_1.jsxs)("div", { className: "text-[10px] font-mono text-white/60 flex items-center justify-between", children: [(0, jsx_runtime_1.jsx)("span", { children: mem.date }), (0, jsx_runtime_1.jsx)("span", { className: "text-[#D9F044] font-bold", children: mem.author })] })] })] }, mem.id));
                            }) })] })), viewMode === 'timeline' && ((0, jsx_runtime_1.jsx)("div", { className: "relative border-l-4 border-[#A84735] pl-6 sm:pl-8 ml-4 sm:ml-6 space-y-10 py-4", children: filteredMemories.map((mem, index) => {
                        const imgSrc = (0, editorialMedia_1.resolveEditorialMemoryPhoto)(mem.id, mem.imageUrl);
                        return ((0, jsx_runtime_1.jsxs)("div", { className: "relative group", children: [(0, jsx_runtime_1.jsx)("div", { className: "absolute -left-[32px] sm:-left-[40px] top-1.5 w-5 h-5 rounded-full bg-[#A84735] border-4 border-[#F3EFE6] shadow-sm group-hover:bg-[#D9F044] transition-colors" }), (0, jsx_runtime_1.jsxs)("div", { className: "p-6 bg-[#FAF7F2] border-2 border-[#141413] shadow-md grid grid-cols-1 md:grid-cols-12 gap-6 items-center", children: [(0, jsx_runtime_1.jsx)("div", { className: "md:col-span-4 overflow-hidden h-48 bg-[#141413] border border-[#141413]", children: (0, jsx_runtime_1.jsx)("img", { src: imgSrc, alt: mem.title, className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ease-out" }) }), (0, jsx_runtime_1.jsxs)("div", { className: "md:col-span-8 space-y-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center gap-3 text-xs font-mono text-[#827C70]", children: [(0, jsx_runtime_1.jsxs)("span", { className: "px-2.5 py-0.5 bg-[#141413] text-[#D9F044] font-bold text-[10px]", children: ["CHAPTER ", String(index + 1).padStart(2, '0')] }), (0, jsx_runtime_1.jsx)("span", { children: mem.date }), (0, jsx_runtime_1.jsx)("span", { children: "\u2022" }), (0, jsx_runtime_1.jsx)("span", { className: "text-[#A84735] uppercase font-bold", children: mem.category.replace('_', ' ') })] }), (0, jsx_runtime_1.jsx)("h3", { className: "font-display text-xl sm:text-2xl font-bold text-[#141413]", children: mem.title }), (0, jsx_runtime_1.jsx)("p", { className: "text-xs sm:text-sm text-[#33312B] leading-relaxed font-serif italic", children: mem.story }), (0, jsx_runtime_1.jsxs)("div", { className: "pt-2 flex items-center justify-between border-t border-dashed border-[#141413]/25 text-xs font-mono", children: [(0, jsx_runtime_1.jsxs)("span", { className: "text-[#827C70]", children: ["RECORDED BY ", mem.author] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setActiveMemory(mem), className: "text-[#8E3542] font-bold hover:underline cursor-pointer", children: "VIEW FULL MEDIA \u2197" })] })] })] })] }, mem.id));
                    }) })), viewMode === 'contact' && ((0, jsx_runtime_1.jsxs)("div", { className: "p-6 bg-[#111110] text-[#FAF7F2] border-2 border-[#141413] space-y-6 shadow-2xl", style: { cursor: archiveLoupe.active ? 'none' : 'crosshair' }, children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between text-xs font-mono text-white/60 border-b border-white/10 pb-3", children: [(0, jsx_runtime_1.jsx)("span", { className: "font-bold", children: "CONTACT SHEET // MASTER PROOFS \u00B7 24 EXPOSURES" }), (0, jsx_runtime_1.jsx)("span", { className: "text-[#D9F044] font-bold", children: "RED WAX SELECTIONS" })] }), (0, jsx_runtime_1.jsx)("div", { className: "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4", children: filteredMemories.map((mem, idx) => {
                                const imgSrc = (0, editorialMedia_1.resolveEditorialMemoryPhoto)(mem.id, mem.imageUrl);
                                return ((0, jsx_runtime_1.jsxs)("div", { onClick: () => setActiveMemory(mem), onMouseMove: (e) => {
                                        const rect = e.currentTarget.getBoundingClientRect();
                                        setArchiveLoupe({
                                            active: true,
                                            x: e.clientX,
                                            y: e.clientY,
                                            relX: ((e.clientX - rect.left) / rect.width) * 100,
                                            relY: ((e.clientY - rect.top) / rect.height) * 100,
                                            src: imgSrc,
                                            label: `${idx + 1}A · ${mem.date}`,
                                        });
                                    }, onMouseLeave: () => setArchiveLoupe((p) => ({ ...p, active: false })), className: "relative p-2 bg-black border border-white/20 group hover:border-[#D9F044] transition-colors space-y-1.5", children: [(0, jsx_runtime_1.jsxs)("div", { className: "relative aspect-square overflow-hidden bg-neutral-900", children: [(0, jsx_runtime_1.jsx)("img", { src: imgSrc, alt: mem.title, className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ease-out" }), idx % 3 === 0 && ((0, jsx_runtime_1.jsx)(PrintPrimitives_1.GreasePencilCircle, { label: "", className: "absolute inset-1 pointer-events-none" }))] }), (0, jsx_runtime_1.jsxs)("div", { className: "text-[9px] font-mono text-white/70 truncate px-0.5", children: [idx + 1, "A \u00B7 ", mem.title] })] }, mem.id));
                            }) })] })), archiveLoupe.active && ((0, jsx_runtime_1.jsx)("div", { "aria-hidden": "true", className: "pointer-events-none fixed z-[9995] hidden md:block", style: {
                        left: archiveLoupe.x - 80,
                        top: archiveLoupe.y - 80,
                        width: 160,
                        height: 160,
                    }, children: (0, jsx_runtime_1.jsx)("div", { className: "w-full h-full rounded-full border-4 border-[#171714] ring-2 ring-[#D9F044] shadow-2xl overflow-hidden relative bg-black", style: {
                            backgroundImage: `url(${archiveLoupe.src})`,
                            backgroundSize: '260%',
                            backgroundPosition: `${archiveLoupe.relX}% ${archiveLoupe.relY}%`,
                            backgroundRepeat: 'no-repeat',
                        }, children: (0, jsx_runtime_1.jsx)("div", { className: "absolute bottom-2 inset-x-0 text-center", children: (0, jsx_runtime_1.jsx)("span", { className: "bg-black/85 text-[#D9F044] font-mono text-[8px] px-1.5 py-0.5", children: archiveLoupe.label }) }) }) })), viewMode === 'collage' && ((0, jsx_runtime_1.jsxs)("div", { className: "relative min-h-[620px] sm:min-h-[680px] bg-[#1C1A17] border-2 border-[#171714] shadow-2xl overflow-hidden p-4 sm:p-8 select-none", onPointerMove: (e) => {
                        if (!draggingCollage)
                            return;
                        const dx = e.clientX - draggingCollage.startX;
                        const dy = e.clientY - draggingCollage.startY;
                        setCollageLayout((prev) => ({
                            ...prev,
                            [draggingCollage.id]: {
                                ...(prev[draggingCollage.id] || { x: 0, y: 0, rot: 0, z: topZRef.current }),
                                x: draggingCollage.origX + dx,
                                y: draggingCollage.origY + dy,
                            },
                        }));
                    }, onPointerUp: () => setDraggingCollage(null), onPointerCancel: () => setDraggingCollage(null), children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between text-[10px] font-mono text-white/50 uppercase tracking-widest border-b border-white/10 pb-2 mb-4", children: [(0, jsx_runtime_1.jsxs)("span", { children: ["DARKROOM COLLAGE TABLE // ", Math.min(12, filteredMemories.length), " PRINTS"] }), (0, jsx_runtime_1.jsx)("span", { children: "PORTRA 400 // WORKBENCH" })] }), (0, jsx_runtime_1.jsx)("div", { className: "relative w-full h-[540px]", children: filteredMemories.slice(0, 12).map((mem, idx) => {
                                const imgSrc = (0, editorialMedia_1.resolveEditorialMemoryPhoto)(mem.id, mem.imageUrl);
                                const defX = (idx % 4) * 240 + (idx % 2) * 28;
                                const defY = Math.floor(idx / 4) * 165 + (idx % 3) * 14;
                                const defRot = ((idx % 5) - 2) * 4.2;
                                const state = collageLayout[mem.id] || {
                                    x: defX,
                                    y: defY,
                                    rot: defRot,
                                    z: idx + 1,
                                };
                                return ((0, jsx_runtime_1.jsxs)("div", { onPointerDown: (e) => {
                                        e.stopPropagation();
                                        topZRef.current += 1;
                                        setCollageLayout((prev) => ({
                                            ...prev,
                                            [mem.id]: { ...state, z: topZRef.current },
                                        }));
                                        setDraggingCollage({
                                            id: mem.id,
                                            startX: e.clientX,
                                            startY: e.clientY,
                                            origX: state.x,
                                            origY: state.y,
                                        });
                                    }, onPointerUp: (e) => {
                                        if (draggingCollage &&
                                            draggingCollage.id === mem.id &&
                                            Math.hypot(e.clientX - draggingCollage.startX, e.clientY - draggingCollage.startY) < 6) {
                                            setActiveMemory(mem);
                                        }
                                    }, className: "absolute w-44 sm:w-52 bg-[#FAF7F2] border border-[#171714] p-2 pb-4 shadow-[0_20px_35px_rgba(0,0,0,0.6)] cursor-grab active:cursor-grabbing touch-none", style: {
                                        transform: `translate3d(${state.x}px, ${state.y}px, 0) rotate(${state.rot}deg)`,
                                        zIndex: state.z,
                                    }, children: [(0, jsx_runtime_1.jsx)(PrintPrimitives_1.ScotchTape, { className: "mx-auto -mt-5 mb-1 h-4 w-16" }), (0, jsx_runtime_1.jsx)("div", { className: "aspect-[4/5] bg-[#141413] overflow-hidden pointer-events-none", children: (0, jsx_runtime_1.jsx)("img", { src: imgSrc, alt: mem.title, className: "w-full h-full object-cover" }) }), (0, jsx_runtime_1.jsx)("div", { className: "pt-2 font-handwriting text-base font-bold text-[#171714] truncate leading-none", children: mem.title }), (0, jsx_runtime_1.jsx)("div", { className: "text-[9px] font-mono text-[#77766f] pt-0.5", children: mem.date })] }, mem.id));
                            }) })] })), activeMemory && ((0, jsx_runtime_1.jsx)("div", { role: "dialog", "aria-modal": "true", className: "fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6", onClick: () => setActiveMemory(null), children: (0, jsx_runtime_1.jsxs)("div", { onClick: (e) => e.stopPropagation(), className: "dialog-enter relative max-w-5xl w-full max-h-[94vh] overflow-y-auto bg-[#FAF7F2] border-2 border-[#141413] shadow-2xl flex flex-col md:flex-row text-[#141413]", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setActiveMemory(null), className: "absolute top-4 right-4 z-20 p-2 rounded-full bg-black/70 hover:bg-black text-white transition-colors cursor-pointer", "aria-label": "Close Lightbox", children: (0, jsx_runtime_1.jsx)(lucide_react_1.X, { size: 16 }) }), (0, jsx_runtime_1.jsxs)("div", { className: "md:w-7/12 relative bg-[#181513] flex items-center justify-center min-h-[340px] md:min-h-[560px] overflow-hidden", children: [(0, jsx_runtime_1.jsx)("img", { src: (0, editorialMedia_1.resolveEditorialMemoryPhoto)(activeMemory.id, activeMemory.imageUrl), alt: activeMemory.title, className: `w-full h-full object-cover ${isGrainActive ? 'contrast-105' : ''}` }), isGrainActive && ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)("div", { "aria-hidden": "true", className: "pointer-events-none absolute inset-0 opacity-20 bg-[radial-gradient(circle,rgba(255,255,255,0.4)_1px,transparent_1px)] [background-size:6px_6px]" }), (0, jsx_runtime_1.jsx)("div", { "aria-hidden": "true", className: "pointer-events-none absolute inset-0", style: {
                                                    backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noise\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noise)\' opacity=\'0.4\'/%3E%3C/svg%3E")',
                                                    backgroundSize: '180px 180px',
                                                    mixBlendMode: 'overlay',
                                                    opacity: 0.35,
                                                } })] })), (0, jsx_runtime_1.jsx)("div", { className: "absolute bottom-4 left-4 z-10", children: (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setIsGrainActive(!isGrainActive), className: "px-3 py-1 rounded-full bg-black/70 backdrop-blur-md text-white text-[10px] font-mono border border-white/20 hover:bg-black transition-colors cursor-pointer", children: isGrainActive ? 'GRAIN: ON' : 'GRAIN: OFF' }) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "md:w-5/12 p-6 sm:p-8 flex flex-col justify-between space-y-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "space-y-4", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between text-xs font-mono text-[#827870] border-b border-[#DDD4C8] pb-3", children: [(0, jsx_runtime_1.jsx)("span", { className: "uppercase text-[#8E3542] font-bold px-2 py-0.5 rounded bg-[#8E3542]/10", children: activeMemory.category.replace('_', ' ') }), (0, jsx_runtime_1.jsx)("span", { children: activeMemory.date })] }), (0, jsx_runtime_1.jsx)("h2", { className: "font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#181513]", children: activeMemory.title }), (0, jsx_runtime_1.jsx)("p", { className: "text-sm text-[#4A423D] leading-relaxed", children: activeMemory.story }), (0, jsx_runtime_1.jsxs)("div", { className: "text-xs font-mono text-[#827870] space-y-1", children: [(0, jsx_runtime_1.jsxs)("div", { children: ["RECORDED BY: ", activeMemory.author.toUpperCase()] }), (0, jsx_runtime_1.jsx)("div", { children: "ARCHIVE STATUS: PERMANENTLY PRESERVED" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "p-3.5 bg-[#EFE9DA] border border-[#141413]/35 space-y-2", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between", children: [(0, jsx_runtime_1.jsxs)("span", { className: "text-[10px] font-mono uppercase tracking-widest text-[#A84735] font-bold flex items-center gap-1", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Sparkles, { size: 11 }), (0, jsx_runtime_1.jsx)("span", { children: "AI VIBE READ" })] }), (0, jsx_runtime_1.jsx)("button", { type: "button", disabled: isReadingVibe, onClick: () => handleRunVibeRead(activeMemory), className: "px-2.5 py-0.5 bg-[#141413] text-[#D9F044] text-[10px] font-mono font-bold hover:bg-[#8E3542] hover:text-white transition-colors cursor-pointer", children: isReadingVibe ? 'READING...' : vibeRead ? 'RE-READ' : 'READ VIBE' })] }), vibeRead && ((0, jsx_runtime_1.jsxs)("div", { className: "space-y-1 text-xs", children: [(0, jsx_runtime_1.jsxs)("p", { className: "font-serif italic text-[#141413] leading-snug", children: ["\u201C", vibeRead.caption, "\u201D"] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between text-[10px] font-mono text-[#33312B] pt-1", children: [(0, jsx_runtime_1.jsxs)("span", { children: ["\u266A ", vibeRead.musicMood] }), (0, jsx_runtime_1.jsx)("span", { className: "px-1.5 py-0.5 bg-[#141413] text-[#D9F044] font-bold", children: vibeRead.vibeTag })] })] }))] }), activeMemory.associatedTrack && ((0, jsx_runtime_1.jsxs)("div", { className: "p-3.5 bg-white border border-[#141413]/30 flex items-center justify-between gap-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2.5", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Disc3, { size: 18, className: "text-[#8E3542] animate-spin" }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("div", { className: "text-[10px] font-mono text-[#827C70] font-bold", children: "ASSOCIATED TRACK" }), (0, jsx_runtime_1.jsx)("div", { className: "text-xs font-bold text-[#141413]", children: activeMemory.associatedTrack })] })] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => onPlayTrack('bed_peace_vibe'), className: "px-3 py-1.5 rounded-full bg-[#141413] text-[#D9F044] text-xs font-mono font-bold hover:bg-[#8E3542] transition-colors cursor-pointer", children: "PLAY" })] })), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-2 pt-2 border-t border-[#141413]/20", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between gap-2", children: [(0, jsx_runtime_1.jsxs)("div", { className: "text-[10px] font-mono uppercase tracking-widest text-[#827C70] font-bold", children: ["NOTES (", activeMemory.comments?.length || 0, ")"] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", disabled: aiCommentingId === activeMemory.id, onClick: handleAskBestieToComment, className: "pressable inline-flex items-center gap-1 px-2 py-0.5 bg-[#D9F044] border border-[#141413] font-mono text-[9px] font-bold text-[#141413] uppercase disabled:opacity-50", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Sparkles, { size: 10 }), (0, jsx_runtime_1.jsx)("span", { children: aiCommentingId === activeMemory.id ? 'WRITING...' : 'ASK BESTIE TO COMMENT' })] })] }), (0, jsx_runtime_1.jsx)("div", { className: "max-h-32 overflow-y-auto space-y-2 pr-1 text-xs", children: activeMemory.comments && activeMemory.comments.length > 0 ? (activeMemory.comments.map((c) => ((0, jsx_runtime_1.jsxs)("div", { className: "p-2.5 bg-white border border-[#141413]/20 text-[#33312B]", children: [c.author && ((0, jsx_runtime_1.jsx)("div", { className: "font-mono text-[9px] font-bold text-[#A84735] mb-0.5", children: c.author })), (0, jsx_runtime_1.jsx)("p", { children: c.text }), (0, jsx_runtime_1.jsx)("span", { className: "text-[9px] font-mono text-[#827C70]", children: c.createdAt })] }, c.id)))) : ((0, jsx_runtime_1.jsx)("div", { className: "text-xs text-[#827C70] italic", children: "No notes attached yet. Add one below!" })) }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2 pt-1", children: [(0, jsx_runtime_1.jsx)("input", { type: "text", placeholder: "Add a sweet note...", value: newCommentText, onChange: (e) => setNewCommentText(e.target.value), className: "flex-1 px-3 py-2 border border-[#141413]/35 text-xs bg-white focus:outline-none focus:border-[#8E3542]", onKeyDown: (e) => e.key === 'Enter' && handleAddComment() }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: handleAddComment, className: "px-4 py-2 bg-[#141413] text-white text-xs font-mono font-bold hover:bg-[#8E3542] pressable cursor-pointer", children: "Post" })] })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "pt-4 border-t border-[#DDD4C8] flex items-center justify-between text-xs font-mono", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => handleLike(activeMemory.id), className: "flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#D5C9BE] bg-white hover:bg-[#FAF7F2] text-[#8E3542] font-bold transition-colors cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Heart, { size: 14, fill: "#8E3542" }), (0, jsx_runtime_1.jsxs)("span", { children: [activeMemory.likes, " LIKES"] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => {
                                                            const curIdx = filteredMemories.findIndex((m) => m.id === activeMemory.id);
                                                            if (curIdx > 0)
                                                                setActiveMemory(filteredMemories[curIdx - 1]);
                                                        }, className: "p-2 rounded-full border border-[#D5C9BE] bg-white hover:bg-[#FAF7F2] cursor-pointer", "aria-label": "Previous memory", children: (0, jsx_runtime_1.jsx)(lucide_react_1.ChevronLeft, { size: 15 }) }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => {
                                                            const curIdx = filteredMemories.findIndex((m) => m.id === activeMemory.id);
                                                            if (curIdx < filteredMemories.length - 1) {
                                                                setActiveMemory(filteredMemories[curIdx + 1]);
                                                            }
                                                        }, className: "p-2 rounded-full border border-[#D5C9BE] bg-white hover:bg-[#FAF7F2] cursor-pointer", "aria-label": "Next memory", children: (0, jsx_runtime_1.jsx)(lucide_react_1.ChevronRight, { size: 15 }) })] })] })] })] }) })), isAddModalOpen && ((0, jsx_runtime_1.jsx)("div", { role: "dialog", "aria-modal": "true", className: "fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4", onClick: () => setIsAddModalOpen(false), children: (0, jsx_runtime_1.jsxs)("div", { onClick: (e) => e.stopPropagation(), className: "max-w-lg w-full bg-[#FAF7F2] border-2 border-[#141413] shadow-2xl p-6 sm:p-8 space-y-6 text-[#141413] dialog-enter", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between border-b border-[#141413]/25 pb-4", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("div", { className: "text-[10px] font-mono uppercase tracking-widest text-[#8E3542] font-bold", children: "CONTRIBUTE TO THE ARCHIVE" }), (0, jsx_runtime_1.jsx)("h3", { className: "font-display text-2xl font-bold", children: "Record a New Memory" })] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setIsAddModalOpen(false), className: "p-2 border border-[#141413]/20 text-[#827C70] hover:text-[#141413] cursor-pointer", children: (0, jsx_runtime_1.jsx)(lucide_react_1.X, { size: 18 }) })] }), (0, jsx_runtime_1.jsxs)("form", { onSubmit: handleCreateMemory, className: "space-y-4 text-xs font-mono", children: [(0, jsx_runtime_1.jsxs)("div", { className: "space-y-1", children: [(0, jsx_runtime_1.jsx)("label", { className: "text-[#827C70] uppercase text-[10px] font-bold", children: "Title" }), (0, jsx_runtime_1.jsx)("input", { type: "text", required: true, placeholder: "e.g. Rainy Night Burger Sprint", value: newTitle, onChange: (e) => setNewTitle(e.target.value), className: "w-full px-3 py-2.5 border border-[#141413]/35 bg-white text-xs focus:outline-none focus:border-[#8E3542]" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-1", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between", children: [(0, jsx_runtime_1.jsx)("label", { className: "text-[#827C70] uppercase text-[10px] font-bold", children: "The Story" }), (0, jsx_runtime_1.jsxs)("button", { type: "button", disabled: isGeneratingStory || !newTitle.trim(), onClick: async () => {
                                                            if (!newTitle.trim())
                                                                return;
                                                            setIsGeneratingStory(true);
                                                            try {
                                                                const r = await fetch('/api/memories/generate-story', {
                                                                    method: 'POST',
                                                                    headers: { 'Content-Type': 'application/json' },
                                                                    body: JSON.stringify({
                                                                        title: newTitle,
                                                                        category: newCategory,
                                                                        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
                                                                    }),
                                                                });
                                                                const data = await r.json();
                                                                if (data?.caption)
                                                                    setNewStory(data.caption);
                                                            }
                                                            catch { }
                                                            setIsGeneratingStory(false);
                                                        }, className: "flex items-center gap-1 px-2.5 py-1 bg-[#D9F044] text-[#141413] border border-[#141413] text-[10px] font-mono font-bold hover:bg-white disabled:opacity-40 pressable cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Sparkles, { size: 10 }), (0, jsx_runtime_1.jsx)("span", { children: isGeneratingStory ? 'WRITING...' : 'AI CAPTION' })] })] }), (0, jsx_runtime_1.jsx)("textarea", { rows: 3, placeholder: "Describe what happened, what was playing...", value: newStory, onChange: (e) => setNewStory(e.target.value), className: "w-full px-3 py-2.5 border border-[#141413]/35 bg-white text-xs focus:outline-none focus:border-[#8E3542]" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-2 gap-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "space-y-1", children: [(0, jsx_runtime_1.jsx)("label", { className: "text-[#827C70] uppercase text-[10px] font-bold", children: "Author" }), (0, jsx_runtime_1.jsxs)("select", { value: newAuthor, onChange: (e) => setNewAuthor(e.target.value), className: "w-full px-3 py-2.5 border border-[#141413]/35 bg-white text-xs focus:outline-none", children: [(0, jsx_runtime_1.jsx)("option", { value: "Both", children: "Both" }), (0, jsx_runtime_1.jsx)("option", { value: "Mr. Slappy", children: "Mr. Slappy" }), (0, jsx_runtime_1.jsx)("option", { value: "Mrs. Slappy", children: "Mrs. Slappy" })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-1", children: [(0, jsx_runtime_1.jsx)("label", { className: "text-[#827C70] uppercase text-[10px] font-bold", children: "Category" }), (0, jsx_runtime_1.jsxs)("select", { value: newCategory, onChange: (e) => setNewCategory(e.target.value), className: "w-full px-3 py-2.5 border border-[#141413]/35 bg-white text-xs focus:outline-none", children: [(0, jsx_runtime_1.jsx)("option", { value: "milestone", children: "Milestone" }), (0, jsx_runtime_1.jsx)("option", { value: "late_night", children: "Late Night" }), (0, jsx_runtime_1.jsx)("option", { value: "bed_peace", children: "Bed Peace" }), (0, jsx_runtime_1.jsx)("option", { value: "adventure", children: "Adventure" }), (0, jsx_runtime_1.jsx)("option", { value: "inside_joke", children: "Inside Joke" })] })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-1.5", children: [(0, jsx_runtime_1.jsx)("label", { className: "text-[#827C70] uppercase text-[10px] font-bold", children: "Photo" }), (0, jsx_runtime_1.jsx)("input", { type: "text", placeholder: "Image URL", value: newImageUrl, onChange: (e) => setNewImageUrl(e.target.value), className: "w-full px-3 py-2 border border-[#141413]/35 bg-white text-xs focus:outline-none focus:border-[#8E3542]" }), (0, jsx_runtime_1.jsx)("div", { className: "grid grid-cols-3 sm:grid-cols-6 gap-2 pt-1", children: [
                                                    { id: 'bouquet', label: 'Bouquet', url: editorialMedia_1.OUR_PHOTOS.flowersSmile },
                                                    { id: 'roses', label: 'Roses', url: editorialMedia_1.OUR_PHOTOS.flowersPortrait },
                                                    { id: 'delivery', label: 'Delivery', url: editorialMedia_1.OUR_PHOTOS.flowersGive },
                                                    { id: 'embrace', label: 'Embrace', url: editorialMedia_1.OUR_PHOTOS.flowersEmbrace },
                                                    { id: 'portrait', label: 'Portrait', url: editorialMedia_1.OUR_PHOTOS.mrsPortrait },
                                                    { id: 'classic', label: 'Slappys', url: editorialMedia_1.OUR_PHOTOS.photo03 },
                                                ].map((pst) => ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setNewImageUrl(pst.url), className: `p-1.5 border text-left pressable cursor-pointer ${newImageUrl === pst.url
                                                        ? 'border-[#8E3542] bg-[#8E3542]/10 ring-1 ring-[#8E3542]'
                                                        : 'border-[#141413]/25 bg-white hover:bg-[#FAF7F2]'}`, children: [(0, jsx_runtime_1.jsx)("div", { className: "aspect-square w-full overflow-hidden bg-black/10 mb-1", children: (0, jsx_runtime_1.jsx)("img", { src: pst.url, alt: pst.label, className: "w-full h-full object-cover" }) }), (0, jsx_runtime_1.jsx)("div", { className: "text-[9px] font-mono font-bold truncate text-[#141413]", children: pst.label })] }, pst.id))) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-1", children: [(0, jsx_runtime_1.jsx)("label", { className: "text-[#827C70] uppercase text-[10px] font-bold", children: "Associated Soundtrack" }), (0, jsx_runtime_1.jsx)("select", { value: newTrack, onChange: (e) => setNewTrack(e.target.value), className: "w-full px-3 py-2.5 border border-[#141413]/35 bg-white text-xs focus:outline-none", children: audioEngine_1.PLAYLIST.map((t) => ((0, jsx_runtime_1.jsxs)("option", { value: t.id, children: [t.title, " (", t.genre, ")"] }, t.id))) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "pt-4 flex items-center justify-end gap-3 border-t border-[#141413]/25", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setIsAddModalOpen(false), className: "px-4 py-2 border border-[#141413]/30 hover:bg-white text-xs font-mono font-bold cursor-pointer pressable", children: "Cancel" }), (0, jsx_runtime_1.jsx)("button", { type: "submit", className: "px-5 py-2.5 bg-[#141413] hover:bg-[#8E3542] text-white text-xs font-mono font-bold pressable cursor-pointer", children: "Save Memory" })] })] })] }) }))] }) }));
};
exports.MemoryArchiveSection = MemoryArchiveSection;
