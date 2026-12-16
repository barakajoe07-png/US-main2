"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MemoriesSection = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const react_google_maps_1 = require("@vis.gl/react-google-maps");
const lucide_react_1 = require("lucide-react");
const canvas_confetti_1 = __importDefault(require("canvas-confetti"));
const polaroidMemories_1 = require("../../utils/polaroidMemories");
const dateSpots_1 = require("../../utils/dateSpots");
const editorialMedia_1 = require("../../utils/editorialMedia");
const audioEngine_1 = require("../../utils/audioEngine");
const FirebaseProvider_1 = require("../FirebaseProvider");
const firebase_1 = require("../../firebase");
const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
const CATEGORY_LABELS = {
    late_night: 'Late Night',
    bed_peace: 'Bed Peace',
    adventure: 'Adventure',
    inside_joke: 'Inside Joke',
    milestone: 'Milestone',
};
const SpotMarker = ({ spot, isSelected, onSelect, onCloseInfo, onToggleVisited, onDelete, }) => {
    const [markerRef, marker] = (0, react_google_maps_1.useAdvancedMarkerRef)();
    const meta = dateSpots_1.SPOT_CATEGORY_META[spot.category] || dateSpots_1.SPOT_CATEGORY_META.stargaze;
    return ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)(react_google_maps_1.AdvancedMarker, { ref: markerRef, position: { lat: spot.lat, lng: spot.lng }, title: spot.title, onClick: () => onSelect(spot.id), children: (0, jsx_runtime_1.jsx)(react_google_maps_1.Pin, { background: spot.visited ? '#7D3C46' : meta.color, borderColor: spot.visited ? '#F3ECE7' : meta.borderColor, glyphColor: "#FAF7F2", scale: isSelected ? 1.2 : 1.02 }) }), isSelected && marker && ((0, jsx_runtime_1.jsx)(react_google_maps_1.InfoWindow, { anchor: marker, maxWidth: 260, onCloseClick: onCloseInfo, children: (0, jsx_runtime_1.jsxs)("div", { className: "p-1 text-[#1F1B18] space-y-1.5 font-sans", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-wider text-[#7D3C46]", children: [(0, jsx_runtime_1.jsx)("span", { children: meta.label }), (0, jsx_runtime_1.jsx)("span", { className: "text-[#8A8078]", children: spot.visited ? 'Visited' : 'Wishlist' })] }), (0, jsx_runtime_1.jsx)("h4", { className: "font-display text-base text-[#1F1B18] leading-snug", children: spot.title }), (0, jsx_runtime_1.jsx)("p", { className: "text-xs text-[#5C534D] leading-relaxed", children: spot.note }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between gap-2 pt-2 border-t border-[#E4DBD3]", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => onToggleVisited(spot), className: "px-2.5 py-1 rounded text-[11px] font-medium bg-[#26201C] text-[#FAF7F2] hover:bg-[#3A312B] cursor-pointer", children: spot.visited ? 'Mark Wishlist' : 'Mark Visited' }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => onDelete(spot.id), className: "px-2.5 py-1 rounded text-[11px] font-medium bg-[#F3ECE7] text-[#7D3C46] hover:bg-[#E7DDD5] cursor-pointer", children: "Remove" })] })] }) }))] }));
};
const MemoriesSection = ({ memories, onChangeMemories, onRestoreSampleMemories, onPlayTrack, prefillPoem, onClearPrefillPoem, subView, onChangeSubView, }) => {
    const { user, isSyncActive } = (0, FirebaseProvider_1.useFirebase)();
    // Gallery filter & active archival reader state
    const [selectedCategory, setSelectedCategory] = (0, react_1.useState)('all');
    const [readerIndex, setReaderIndex] = (0, react_1.useState)(null);
    const [isFlipped, setIsFlipped] = (0, react_1.useState)(false);
    const [commentInput, setCommentInput] = (0, react_1.useState)('');
    // Add Memory form state
    const [isAdding, setIsAdding] = (0, react_1.useState)(Boolean(prefillPoem));
    const [newTitle, setNewTitle] = (0, react_1.useState)('');
    const [newStory, setNewStory] = (0, react_1.useState)('');
    const [newAuthor, setNewAuthor] = (0, react_1.useState)('Both');
    const [newCategory, setNewCategory] = (0, react_1.useState)('milestone');
    const [newTrack, setNewTrack] = (0, react_1.useState)('Bed Peace & Sweet Herbs');
    const [selectedArtworkUrl, setSelectedArtworkUrl] = (0, react_1.useState)(editorialMedia_1.MEMORY_ARTWORK_PRESETS[0].url);
    // Sync prefillPoem when navigating from Poems -> Save as Memory
    (0, react_1.useEffect)(() => {
        if (!prefillPoem)
            return;
        setIsAdding(true);
        onChangeSubView('gallery');
        setNewTitle(prefillPoem.title);
        setNewStory(prefillPoem.body);
        setNewAuthor(prefillPoem.author);
        setNewCategory(prefillPoem.mood === 'bed_peace'
            ? 'bed_peace'
            : prefillPoem.mood === 'late_night'
                ? 'late_night'
                : prefillPoem.mood === 'playful'
                    ? 'inside_joke'
                    : 'milestone');
        setSelectedArtworkUrl(editorialMedia_1.EDITORIAL_PHOTOS.loveLetter);
    }, [prefillPoem, onChangeSubView]);
    const filteredMemories = (0, react_1.useMemo)(() => {
        if (selectedCategory === 'all')
            return memories;
        return memories.filter((m) => m.category === selectedCategory);
    }, [memories, selectedCategory]);
    const activeMemory = readerIndex !== null && readerIndex >= 0 && readerIndex < filteredMemories.length
        ? filteredMemories[readerIndex]
        : null;
    // Close archival modal on Escape
    (0, react_1.useEffect)(() => {
        if (!activeMemory)
            return;
        const onKeyDown = (e) => {
            if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target?.tagName))
                return;
            if (e.key === 'Escape') {
                e.preventDefault();
                setReaderIndex(null);
            }
        };
        window.addEventListener('keydown', onKeyDown, true);
        return () => window.removeEventListener('keydown', onKeyDown, true);
    }, [activeMemory]);
    // Reset modal transient inputs when switching cards
    (0, react_1.useEffect)(() => {
        setIsFlipped(false);
        setCommentInput('');
    }, [readerIndex]);
    const handleOpenReader = (idx) => {
        setReaderIndex(idx);
        audioEngine_1.audioEngine.playSfx('pop');
    };
    const handleLikeMemory = async (mem) => {
        audioEngine_1.audioEngine.playSfx('purr');
        const nextLikes = mem.likes + 1;
        onChangeMemories((prev) => prev.map((m) => (m.id === mem.id ? { ...m, likes: nextLikes } : m)));
        if (isSyncActive && user) {
            await (0, firebase_1.updateMemoryLikesInFirestore)(mem.id, nextLikes).catch(() => { });
        }
    };
    const handleCycleFilter = async (mem) => {
        audioEngine_1.audioEngine.playSfx('pop');
        const result = (0, polaroidMemories_1.cycleMemoryFilter)(memories, mem.id);
        onChangeMemories(result.memories);
        if (isSyncActive && user) {
            await (0, firebase_1.updateMemoryFilterInFirestore)(mem.id, result.nextFilter.id).catch(() => { });
        }
    };
    const handleDeleteMemory = async (memId) => {
        audioEngine_1.audioEngine.playSfx('pop');
        const result = (0, polaroidMemories_1.deleteMemoryById)(memories, memId, 0);
        onChangeMemories(result.memories);
        setReaderIndex(null);
        if (isSyncActive && user) {
            await (0, firebase_1.deleteMemoryInFirestore)(memId).catch(() => { });
        }
    };
    const handleAddComment = async (e) => {
        e.preventDefault();
        if (!activeMemory || !commentInput.trim())
            return;
        const result = (0, polaroidMemories_1.addCommentToMemory)(memories, activeMemory.id, commentInput);
        if (!result.added)
            return;
        onChangeMemories(result.memories);
        setCommentInput('');
        audioEngine_1.audioEngine.playSfx('pop');
        const updated = result.memories.find((m) => m.id === activeMemory.id);
        if (isSyncActive && user && updated) {
            await (0, firebase_1.updateMemoryCaptionInFirestore)(activeMemory.id, result.added.text, updated.comments?.length || 1).catch(() => { });
        }
    };
    const handleDeleteComment = async (memoryId, commentId) => {
        audioEngine_1.audioEngine.playSfx('pop');
        const nextList = (0, polaroidMemories_1.deleteCommentFromMemory)(memories, memoryId, commentId);
        onChangeMemories(nextList);
        const updated = nextList.find((m) => m.id === memoryId);
        if (isSyncActive && user && updated) {
            const latest = updated.comments?.length
                ? updated.comments[updated.comments.length - 1].text
                : '';
            await (0, firebase_1.updateMemoryCaptionInFirestore)(memoryId, latest, updated.comments?.length || 0).catch(() => { });
        }
    };
    const handlePlayAssociatedTrack = (trackName) => {
        if (!trackName)
            return;
        const lower = trackName.toLowerCase();
        if (lower.includes('bed peace'))
            onPlayTrack('bed_peace_vibe');
        else if (lower.includes('lo-fi') || lower.includes('midnight'))
            onPlayTrack('lofi_pulse');
        else if (lower.includes('chaos'))
            onPlayTrack('chaos_groove');
        else if (lower.includes('rave') || lower.includes('cyber'))
            onPlayTrack('cyber_rave');
        else if (lower.includes('sunset') || lower.includes('balcony'))
            onPlayTrack('sunset_balcony');
        else
            onPlayTrack('bed_peace_vibe');
    };
    const handleCreateMemory = async (e) => {
        e.preventDefault();
        if (!newTitle.trim() || !newStory.trim())
            return;
        const nowStr = new Date().toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
        const newMem = {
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
        audioEngine_1.audioEngine.playSfx('portal');
        (0, canvas_confetti_1.default)({ particleCount: 40, spread: 50, origin: { y: 0.6 } });
        if (isSyncActive && user) {
            await (0, firebase_1.saveMemoryToFirestore)(user.uid, newMem).catch(() => { });
        }
    };
    // ==================== WORLD ATLAS STATE ====================
    const [spots, setSpots] = (0, react_1.useState)(() => {
        try {
            const stored = localStorage.getItem(dateSpots_1.DATE_SPOTS_STORAGE_KEY);
            if (stored) {
                const parsed = JSON.parse(stored);
                if (Array.isArray(parsed) && parsed.length > 0)
                    return parsed;
            }
        }
        catch {
            // Fallback defaults
        }
        return dateSpots_1.DEFAULT_DATE_SPOTS.map((s) => ({ ...s }));
    });
    const [spotCategoryFilter, setSpotCategoryFilter] = (0, react_1.useState)('all');
    const [selectedSpotId, setSelectedSpotId] = (0, react_1.useState)(spots[0]?.id || null);
    const [isAddingSpot, setIsAddingSpot] = (0, react_1.useState)(false);
    const [spotTitle, setSpotTitle] = (0, react_1.useState)('');
    const [spotNote, setSpotNote] = (0, react_1.useState)('');
    const [spotCat, setSpotCat] = (0, react_1.useState)('stargaze');
    const [spotLat, setSpotLat] = (0, react_1.useState)('34.1184');
    const [spotLng, setSpotLng] = (0, react_1.useState)('-118.3004');
    const [discoverQuery, setDiscoverQuery] = (0, react_1.useState)('romantic scenic overlooks & vinyl cafes in Los Angeles');
    const [discoverResult, setDiscoverResult] = (0, react_1.useState)(null);
    const [isDiscovering, setIsDiscovering] = (0, react_1.useState)(false);
    (0, react_1.useEffect)(() => {
        try {
            localStorage.setItem(dateSpots_1.DATE_SPOTS_STORAGE_KEY, JSON.stringify(spots));
        }
        catch {
            // Ignore quota errors
        }
    }, [spots]);
    (0, react_1.useEffect)(() => {
        if (!isSyncActive || !user)
            return;
        const unsub = (0, firebase_1.subscribeUserDateSpots)(user.uid, (cloudSpots) => {
            if (cloudSpots.length > 0)
                setSpots(cloudSpots);
        }, (err) => console.warn('Date spots sync:', err.message));
        return () => unsub();
    }, [isSyncActive, user]);
    const filteredSpots = (0, react_1.useMemo)(() => (0, dateSpots_1.filterDateSpots)(spots, spotCategoryFilter), [spots, spotCategoryFilter]);
    const handleMapClick = (0, react_1.useCallback)((e) => {
        const latLng = e.detail?.latLng;
        if (!latLng)
            return;
        setSpotLat(latLng.lat.toFixed(6));
        setSpotLng(latLng.lng.toFixed(6));
        setIsAddingSpot(true);
        audioEngine_1.audioEngine.playSfx('pop');
    }, []);
    const handleSaveSpot = async (e) => {
        e.preventDefault();
        const created = (0, dateSpots_1.createDateSpot)({
            title: spotTitle,
            note: spotNote,
            category: spotCat,
            lat: Number(spotLat),
            lng: Number(spotLng),
        });
        if (!created)
            return;
        setSpots((prev) => [created, ...prev]);
        setSelectedSpotId(created.id);
        setSpotTitle('');
        setSpotNote('');
        setIsAddingSpot(false);
        audioEngine_1.audioEngine.playSfx('portal');
        if (isSyncActive && user) {
            await (0, firebase_1.saveDateSpotToFirestore)(user.uid, created).catch(() => { });
        }
    };
    const handleToggleVisitedSpot = async (spot) => {
        audioEngine_1.audioEngine.playSfx('pop');
        const nextVal = !spot.visited;
        setSpots((prev) => (0, dateSpots_1.toggleDateSpotVisited)(prev, spot.id));
        if (isSyncActive && user) {
            await (0, firebase_1.toggleDateSpotVisitedInFirestore)(spot.id, nextVal).catch(() => { });
        }
    };
    const handleDeleteSpot = async (spotId) => {
        audioEngine_1.audioEngine.playSfx('pop');
        setSpots((prev) => (0, dateSpots_1.deleteDateSpotById)(prev, spotId));
        if (selectedSpotId === spotId)
            setSelectedSpotId(null);
        if (isSyncActive && user) {
            await (0, firebase_1.deleteDateSpotInFirestore)(spotId).catch(() => { });
        }
    };
    const handleRunSearchDiscover = async (e) => {
        e.preventDefault();
        if (!discoverQuery.trim() || isDiscovering)
            return;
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
            audioEngine_1.audioEngine.playSfx('bell');
        }
        catch {
            setDiscoverResult({
                answer: 'Search Radar could not connect right now. Try pinning coordinates directly on the map.',
                sources: [],
            });
        }
        finally {
            setIsDiscovering(false);
        }
    };
    return ((0, jsx_runtime_1.jsxs)("div", { className: "max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-10", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-col sm:flex-row sm:items-end justify-between gap-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "space-y-2.5", children: [(0, jsx_runtime_1.jsx)("div", { className: "editorial-kicker", children: "02 / Memories" }), (0, jsx_runtime_1.jsx)("h1", { className: "font-display text-3xl sm:text-5xl font-normal tracking-tight text-[#1F1B18]", children: "The little things, kept forever." }), (0, jsx_runtime_1.jsx)("p", { className: "text-sm sm:text-[15px] text-[#5C534D]", children: "A collection of slow days, happy accidents, and our favourite kind of ordinary." })] }), (0, jsx_runtime_1.jsxs)("div", { className: "inline-flex p-1 bg-[#EAE1D8] border border-[#DDD2C7] rounded self-start sm:self-auto shrink-0", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => onChangeSubView('gallery'), className: `px-3.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${subView === 'gallery'
                                    ? 'bg-[#FAF7F2] text-[#1F1B18] shadow-xs'
                                    : 'text-[#6B615A] hover:text-[#1F1B18]'}`, children: ["Journal Gallery (", memories.length, ")"] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => onChangeSubView('atlas'), "data-testid": "atlas-tab-btn", className: `px-3.5 py-1.5 text-xs font-medium rounded transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${subView === 'atlas'
                                    ? 'bg-[#FAF7F2] text-[#1F1B18] shadow-xs'
                                    : 'text-[#6B615A] hover:text-[#1F1B18]'}`, children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Compass, { size: 13, className: "text-[#7D3C46]" }), (0, jsx_runtime_1.jsxs)("span", { children: ["World Atlas (", spots.length, ")"] })] })] })] }), subView === 'gallery' && ((0, jsx_runtime_1.jsxs)("div", { className: "space-y-8", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-[#E2D8CF]", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-1.5 flex-wrap", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setSelectedCategory('all'), className: `px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${selectedCategory === 'all'
                                            ? 'bg-[#26201C] text-[#FAF7F2]'
                                            : 'bg-[#FAF7F2] text-[#5C534D] border border-[#E2D8CF] hover:text-[#1F1B18]'}`, children: "All" }), Object.keys(CATEGORY_LABELS).map((catKey) => ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setSelectedCategory(catKey), className: `px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${selectedCategory === catKey
                                            ? 'bg-[#26201C] text-[#FAF7F2]'
                                            : 'bg-[#FAF7F2] text-[#5C534D] border border-[#E2D8CF] hover:text-[#1F1B18]'}`, children: CATEGORY_LABELS[catKey] }, catKey)))] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => {
                                    setIsAdding((prev) => !prev);
                                    audioEngine_1.audioEngine.playSfx('pop');
                                }, "data-testid": "add-memory-btn", className: "px-4 py-2 bg-[#26201C] hover:bg-[#3A312B] text-[#FAF7F2] text-xs font-medium rounded flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto transition-colors", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Plus, { size: 14 }), (0, jsx_runtime_1.jsx)("span", { children: isAdding ? 'Close Form' : 'Add Memory' })] })] }), isAdding && ((0, jsx_runtime_1.jsxs)("form", { onSubmit: handleCreateMemory, className: "editorial-card p-6 sm:p-8 space-y-5", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between border-b border-[#E5DDD5] pb-3", children: [(0, jsx_runtime_1.jsx)("h2", { className: "font-display text-xl text-[#1F1B18]", children: "Keep a New Memory" }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => {
                                            setIsAdding(false);
                                            onClearPrefillPoem?.();
                                        }, className: "text-xs text-[#6B615A] hover:text-[#1F1B18] cursor-pointer", children: "Cancel" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-2", children: [(0, jsx_runtime_1.jsx)("span", { className: "block text-xs font-medium text-[#5C534D]", children: "Choose Photograph" }), (0, jsx_runtime_1.jsx)("div", { className: "grid grid-cols-3 sm:grid-cols-6 gap-2.5", children: editorialMedia_1.MEMORY_ARTWORK_PRESETS.map((preset) => ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setSelectedArtworkUrl(preset.url), className: `p-1.5 rounded border text-left transition-all cursor-pointer ${selectedArtworkUrl === preset.url
                                                ? 'border-[#7D3C46] bg-white ring-1 ring-[#7D3C46]'
                                                : 'border-[#E2D8CF] bg-[#FAF7F2]'}`, children: [(0, jsx_runtime_1.jsx)("div", { className: "aspect-square bg-[#E8DFD6] overflow-hidden mb-1", children: (0, jsx_runtime_1.jsx)("img", { src: preset.url, alt: preset.label, referrerPolicy: "no-referrer", className: "w-full h-full object-cover" }) }), (0, jsx_runtime_1.jsx)("div", { className: "text-[10px] font-medium text-[#4A423D] truncate", children: preset.label })] }, preset.id))) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-4", children: [(0, jsx_runtime_1.jsxs)("div", { className: "sm:col-span-1", children: [(0, jsx_runtime_1.jsx)("label", { htmlFor: "mem-title", className: "block text-xs font-medium text-[#5C534D] mb-1", children: "Title" }), (0, jsx_runtime_1.jsx)("input", { id: "mem-title", type: "text", required: true, maxLength: 120, value: newTitle, onChange: (e) => setNewTitle(e.target.value), placeholder: "e.g. Our slow Sunday", className: "w-full editorial-input px-3 py-2 text-sm rounded font-display" })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { htmlFor: "mem-author", className: "block text-xs font-medium text-[#5C534D] mb-1", children: "Kept By" }), (0, jsx_runtime_1.jsxs)("select", { id: "mem-author", value: newAuthor, onChange: (e) => setNewAuthor(e.target.value), className: "w-full editorial-input px-3 py-2 text-xs rounded", children: [(0, jsx_runtime_1.jsx)("option", { value: "Both", children: "Both of Us" }), (0, jsx_runtime_1.jsx)("option", { value: "Mr. Slappy", children: "Mr. Slappy" }), (0, jsx_runtime_1.jsx)("option", { value: "Mrs. Slappy", children: "Mrs. Slappy" })] })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { htmlFor: "mem-cat", className: "block text-xs font-medium text-[#5C534D] mb-1", children: "Chapter" }), (0, jsx_runtime_1.jsx)("select", { id: "mem-cat", value: newCategory, onChange: (e) => setNewCategory(e.target.value), className: "w-full editorial-input px-3 py-2 text-xs rounded", children: Object.keys(CATEGORY_LABELS).map((k) => ((0, jsx_runtime_1.jsx)("option", { value: k, children: CATEGORY_LABELS[k] }, k))) })] })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { htmlFor: "mem-track", className: "block text-xs font-medium text-[#5C534D] mb-1", children: "Background Track Note" }), (0, jsx_runtime_1.jsx)("input", { id: "mem-track", type: "text", maxLength: 100, value: newTrack, onChange: (e) => setNewTrack(e.target.value), className: "w-full editorial-input px-3 py-2 text-xs rounded" })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { htmlFor: "mem-story", className: "block text-xs font-medium text-[#5C534D] mb-1", children: "Story & Memory Note" }), (0, jsx_runtime_1.jsx)("textarea", { id: "mem-story", required: true, rows: 4, maxLength: 1200, value: newStory, onChange: (e) => setNewStory(e.target.value), placeholder: "Write what happened, what song played, or how it felt...", className: "w-full editorial-input px-3.5 py-2.5 text-sm rounded leading-relaxed" })] }), (0, jsx_runtime_1.jsx)("div", { className: "flex justify-end gap-2", children: (0, jsx_runtime_1.jsx)("button", { type: "submit", className: "px-5 py-2 bg-[#26201C] hover:bg-[#3A312B] text-[#FAF7F2] text-xs font-medium rounded cursor-pointer", children: "Save to Gallery" }) })] })), filteredMemories.length === 0 ? ((0, jsx_runtime_1.jsxs)("div", { className: "editorial-card p-12 text-center space-y-4", children: [(0, jsx_runtime_1.jsx)("h2", { className: "font-display text-2xl text-[#1F1B18]", children: "No memories in this view" }), (0, jsx_runtime_1.jsx)("p", { className: "text-sm text-[#6B615A] max-w-sm mx-auto", children: "Add a new photograph and story, or restore our starter memories." }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-center gap-3", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setIsAdding(true), className: "px-4 py-2 bg-[#26201C] text-[#FAF7F2] text-xs font-medium rounded cursor-pointer", children: "Add Memory" }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: onRestoreSampleMemories, className: "px-4 py-2 border border-[#D8CEC4] bg-white text-[#1F1B18] text-xs font-medium rounded flex items-center gap-1.5 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.RotateCcw, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: "Restore Samples" })] })] })] })) : ((0, jsx_runtime_1.jsx)("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6", children: filteredMemories.map((mem, idx) => {
                            const preset = (0, polaroidMemories_1.getPolaroidFilterPreset)(mem.filter);
                            const imgSrc = (0, editorialMedia_1.resolveEditorialMemoryPhoto)(mem.id, mem.imageUrl);
                            const excerpt = mem.story.length > 86 ? `${mem.story.slice(0, 86).trim()}...` : mem.story;
                            return ((0, jsx_runtime_1.jsxs)("article", { className: "editorial-card editorial-card-hover p-4 flex flex-col justify-between space-y-4", children: [(0, jsx_runtime_1.jsxs)("div", { onClick: () => handleOpenReader(idx), role: "button", tabIndex: 0, onKeyDown: (e) => {
                                            if (e.key === 'Enter' || e.key === ' ') {
                                                e.preventDefault();
                                                handleOpenReader(idx);
                                            }
                                        }, className: "space-y-3.5 cursor-pointer text-left", children: [(0, jsx_runtime_1.jsx)("div", { className: "relative w-full aspect-[4/4.2] bg-[#E8DFD6] overflow-hidden", children: (0, jsx_runtime_1.jsx)("img", { src: imgSrc, alt: mem.title, referrerPolicy: "no-referrer", style: { filter: preset.cssFilter }, className: "w-full h-full object-cover transition-all duration-300" }) }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-1", children: [(0, jsx_runtime_1.jsx)("h2", { className: "font-display text-xl text-[#1F1B18] leading-snug", children: mem.title }), (0, jsx_runtime_1.jsx)("p", { className: "text-xs text-[#5C534D] leading-relaxed", children: excerpt })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "pt-3 border-t border-[#EAE1D8] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#8A8078]", children: [(0, jsx_runtime_1.jsxs)("div", { className: "uppercase tracking-wider font-medium text-[10px] whitespace-nowrap", children: [(0, jsx_runtime_1.jsx)("span", { children: mem.author }), (0, jsx_runtime_1.jsx)("span", { className: "mx-1.5", "aria-hidden": "true", children: "\u00B7" }), (0, jsx_runtime_1.jsx)("span", { children: CATEGORY_LABELS[mem.category] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-1.5 shrink-0", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => void handleCycleFilter(mem), title: `Tone: ${preset.label} — click to cycle film tone`, "aria-label": `Cycle film tone for "${mem.title}" (current: ${preset.label})`, className: "px-2 py-1 rounded border border-[#E2D8CF] hover:border-[#7D3C46] text-[10px] font-medium text-[#5C534D] flex items-center gap-1 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.SlidersHorizontal, { size: 10 }), (0, jsx_runtime_1.jsx)("span", { children: preset.label })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => void handleLikeMemory(mem), "aria-label": `Love memory "${mem.title}"`, className: "px-2 py-1 rounded border border-[#E2D8CF] hover:border-[#7D3C46] text-[10px] font-medium text-[#7D3C46] flex items-center gap-1 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Heart, { size: 10, className: "fill-current" }), (0, jsx_runtime_1.jsx)("span", { children: mem.likes })] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => void handleDeleteMemory(mem.id), "aria-label": `Delete memory "${mem.title}"`, title: "Delete memory", className: "p-1.5 rounded border border-[#E2D8CF] text-[#8A8078] hover:text-[#7D3C46] hover:border-[#7D3C46] transition-colors cursor-pointer", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Trash2, { size: 12 }) })] })] })] }, mem.id));
                        }) })), (0, jsx_runtime_1.jsxs)("p", { className: "text-xs text-[#8A8078] pt-2", children: ["Click any photograph to open the full archival note, cycle film tones (", polaroidMemories_1.POLAROID_FILTERS.map((f) => f.label).join(' · '), "), or leave a margin caption."] })] })), subView === 'atlas' && ((0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-6 items-start", children: [(0, jsx_runtime_1.jsxs)("div", { className: "lg:col-span-7 editorial-card p-3 space-y-3", children: [(0, jsx_runtime_1.jsx)("div", { className: "relative w-full h-[380px] sm:h-[480px] bg-[#E8DFD6] overflow-hidden border border-[#E2D8CF]", children: MAPS_API_KEY ? ((0, jsx_runtime_1.jsx)(react_google_maps_1.APIProvider, { apiKey: MAPS_API_KEY, libraries: ['marker'], children: (0, jsx_runtime_1.jsx)(react_google_maps_1.Map, { mapId: "DEMO_MAP_ID", internalUsageAttributionIds: ['gmp_mcp_codeassist_v1_aistudio'], defaultCenter: { lat: 34.0869, lng: -118.2702 }, defaultZoom: 7, gestureHandling: "greedy", className: "w-full h-full", onClick: handleMapClick, children: filteredSpots.map((spot) => ((0, jsx_runtime_1.jsx)(SpotMarker, { spot: spot, isSelected: selectedSpotId === spot.id, onSelect: (id) => {
                                                setSelectedSpotId(id);
                                                audioEngine_1.audioEngine.playSfx('pop');
                                            }, onCloseInfo: () => setSelectedSpotId(null), onToggleVisited: handleToggleVisitedSpot, onDelete: handleDeleteSpot }, spot.id))) }) })) : ((0, jsx_runtime_1.jsxs)("div", { className: "w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-2 bg-[#F5EFEA]", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.MapPin, { size: 24, className: "text-[#7D3C46]" }), (0, jsx_runtime_1.jsx)("p", { className: "font-display text-lg text-[#1F1B18]", children: "Map Preview Key Unavailable" }), (0, jsx_runtime_1.jsx)("p", { className: "text-xs text-[#5C534D] max-w-sm", children: "You can still pin coordinates manually and run Live Date-Night Radar discovery on the right." })] })) }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#6B615A]", children: [(0, jsx_runtime_1.jsx)("span", { children: "Click anywhere on the map to prefill coordinates for a new memory pin." }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setIsAddingSpot((prev) => !prev), className: "px-3 py-1.5 bg-[#26201C] text-[#FAF7F2] text-xs font-medium rounded flex items-center gap-1 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Plus, { size: 12 }), (0, jsx_runtime_1.jsx)("span", { children: isAddingSpot ? 'Close Pin Form' : 'Pin New Spot' })] })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "lg:col-span-5 space-y-5", children: [isAddingSpot && ((0, jsx_runtime_1.jsxs)("form", { onSubmit: handleSaveSpot, className: "editorial-card p-5 space-y-3", children: [(0, jsx_runtime_1.jsx)("div", { className: "editorial-kicker text-[#7D3C46]", children: "Pin New Coordinates" }), (0, jsx_runtime_1.jsx)("input", { type: "text", required: true, value: spotTitle, onChange: (e) => setSpotTitle(e.target.value), placeholder: "Place name (e.g. Echo Park Boathouse)", className: "w-full editorial-input px-3 py-2 text-xs rounded" }), (0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-3 gap-2", children: [(0, jsx_runtime_1.jsx)("select", { value: spotCat, onChange: (e) => setSpotCat(e.target.value), className: "editorial-input px-2 py-1.5 text-xs rounded", children: Object.keys(dateSpots_1.SPOT_CATEGORY_META).map((k) => ((0, jsx_runtime_1.jsx)("option", { value: k, children: dateSpots_1.SPOT_CATEGORY_META[k].label }, k))) }), (0, jsx_runtime_1.jsx)("input", { type: "number", step: "0.000001", required: true, value: spotLat, onChange: (e) => setSpotLat(e.target.value), "aria-label": "Latitude", className: "editorial-input px-2 py-1.5 text-xs font-mono rounded" }), (0, jsx_runtime_1.jsx)("input", { type: "number", step: "0.000001", required: true, value: spotLng, onChange: (e) => setSpotLng(e.target.value), "aria-label": "Longitude", className: "editorial-input px-2 py-1.5 text-xs font-mono rounded" })] }), (0, jsx_runtime_1.jsx)("textarea", { required: true, rows: 2, value: spotNote, onChange: (e) => setSpotNote(e.target.value), placeholder: "Why this place belongs on our atlas...", className: "w-full editorial-input px-3 py-2 text-xs rounded" }), (0, jsx_runtime_1.jsxs)("div", { className: "flex justify-end gap-2", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setIsAddingSpot(false), className: "px-3 py-1.5 text-xs text-[#6B615A] cursor-pointer", children: "Cancel" }), (0, jsx_runtime_1.jsx)("button", { type: "submit", className: "px-4 py-1.5 bg-[#26201C] text-[#FAF7F2] text-xs font-medium rounded cursor-pointer", children: "Save Spot" })] })] })), (0, jsx_runtime_1.jsxs)("div", { className: "editorial-card p-5 space-y-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-1.5 editorial-kicker text-[#7D3C46]", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Sparkles, { size: 12 }), (0, jsx_runtime_1.jsx)("span", { children: "Date-Night Radar (Live Web Search)" })] }), (0, jsx_runtime_1.jsxs)("form", { onSubmit: handleRunSearchDiscover, className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsxs)("div", { className: "relative flex-1", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Search, { size: 12, className: "absolute left-2.5 top-1/2 -translate-y-1/2 text-[#8A8078]" }), (0, jsx_runtime_1.jsx)("input", { type: "text", value: discoverQuery, onChange: (e) => setDiscoverQuery(e.target.value), placeholder: "Find overlooks, jazz caf\u00E9s, quiet beaches...", className: "w-full editorial-input pl-7 pr-2.5 py-2 text-xs rounded" })] }), (0, jsx_runtime_1.jsx)("button", { type: "submit", disabled: isDiscovering, className: "px-3.5 py-2 bg-[#7D3C46] hover:bg-[#662F38] disabled:opacity-50 text-white text-xs font-medium rounded cursor-pointer shrink-0", children: isDiscovering ? 'Scanning...' : 'Discover' })] }), discoverResult && ((0, jsx_runtime_1.jsxs)("div", { className: "bg-[#F5EFEA] border border-[#E4DAD1] rounded p-3 space-y-2 text-xs", children: [(0, jsx_runtime_1.jsx)("p", { className: "text-[#3B332E] leading-relaxed whitespace-pre-line", children: discoverResult.answer }), discoverResult.sources.length > 0 && ((0, jsx_runtime_1.jsx)("div", { className: "flex flex-wrap gap-1.5 pt-2 border-t border-[#E4DAD1]", children: discoverResult.sources.map((src) => ((0, jsx_runtime_1.jsxs)("a", { href: src.uri, target: "_blank", rel: "noopener noreferrer", className: "inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-[#DED4CA] hover:border-[#7D3C46] text-[10px] text-[#7D3C46]", children: [(0, jsx_runtime_1.jsx)("span", { className: "truncate max-w-[150px]", children: src.title }), (0, jsx_runtime_1.jsx)(lucide_react_1.ExternalLink, { size: 9 })] }, src.uri))) }))] }))] }), (0, jsx_runtime_1.jsxs)("div", { className: "editorial-card p-5 space-y-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-1.5 flex-wrap", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setSpotCategoryFilter('all'), className: `px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer ${spotCategoryFilter === 'all'
                                                    ? 'bg-[#26201C] text-[#FAF7F2]'
                                                    : 'bg-white border border-[#E2D8CF] text-[#5C534D]'}`, children: ["All (", spots.length, ")"] }), Object.keys(dateSpots_1.SPOT_CATEGORY_META).map((cat) => ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setSpotCategoryFilter(cat), className: `px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer ${spotCategoryFilter === cat
                                                    ? 'bg-[#26201C] text-[#FAF7F2]'
                                                    : 'bg-white border border-[#E2D8CF] text-[#5C534D]'}`, children: dateSpots_1.SPOT_CATEGORY_META[cat].label }, cat)))] }), (0, jsx_runtime_1.jsx)("div", { className: "space-y-2.5 max-h-[340px] overflow-y-auto pr-1", children: filteredSpots.map((spot) => {
                                            const meta = dateSpots_1.SPOT_CATEGORY_META[spot.category] || dateSpots_1.SPOT_CATEGORY_META.stargaze;
                                            const isActive = selectedSpotId === spot.id;
                                            return ((0, jsx_runtime_1.jsxs)("div", { onClick: () => setSelectedSpotId(spot.id), className: `p-3 rounded border cursor-pointer transition-colors ${isActive
                                                    ? 'bg-white border-[#7D3C46]'
                                                    : 'bg-[#F8F4EF] border-[#E5DDD5] hover:border-[#C9BCB0]'}`, children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-start justify-between gap-2", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("div", { className: "font-display text-sm text-[#1F1B18]", children: spot.title }), (0, jsx_runtime_1.jsxs)("div", { className: "text-[10px] font-mono text-[#8A8078] mt-0.5", children: [meta.label, " \u00B7 ", spot.lat.toFixed(3), ", ", spot.lng.toFixed(3)] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-1 shrink-0", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: (e) => {
                                                                            e.stopPropagation();
                                                                            void handleToggleVisitedSpot(spot);
                                                                        }, title: spot.visited ? 'Visited' : 'Mark visited', className: `p-1 cursor-pointer ${spot.visited ? 'text-[#7D3C46]' : 'text-[#A29890] hover:text-[#7D3C46]'}`, children: (0, jsx_runtime_1.jsx)(lucide_react_1.CheckCircle2, { size: 14 }) }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: (e) => {
                                                                            e.stopPropagation();
                                                                            void handleDeleteSpot(spot.id);
                                                                        }, "aria-label": `Delete spot "${spot.title}"`, className: "p-1 text-[#A29890] hover:text-[#7D3C46] cursor-pointer", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Trash2, { size: 13 }) })] })] }), (0, jsx_runtime_1.jsx)("p", { className: "text-xs text-[#5C534D] mt-1.5 leading-relaxed", children: spot.note })] }, spot.id));
                                        }) })] })] })] })), activeMemory && ((0, jsx_runtime_1.jsx)("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#1F1B18]/65", onClick: () => setReaderIndex(null), children: (0, jsx_runtime_1.jsxs)("div", { className: "editorial-card w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6", onClick: (e) => e.stopPropagation(), children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-start justify-between gap-4 border-b border-[#E5DDD5] pb-4", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsxs)("div", { className: "editorial-kicker text-[#7D3C46]", children: [activeMemory.author, " \u00B7 ", CATEGORY_LABELS[activeMemory.category], " \u00B7 ", activeMemory.date] }), (0, jsx_runtime_1.jsx)("h2", { className: "font-display text-2xl sm:text-3xl text-[#1F1B18] mt-1", children: activeMemory.title })] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setReaderIndex(null), "aria-label": "Close Memory Reader", className: "p-2 rounded border border-[#E2D8CF] text-[#6B615A] hover:text-[#1F1B18] cursor-pointer", children: (0, jsx_runtime_1.jsx)(lucide_react_1.X, { size: 16 }) })] }), !isFlipped ? ((0, jsx_runtime_1.jsxs)("div", { className: "space-y-3", children: [(0, jsx_runtime_1.jsx)("div", { className: "w-full aspect-[16/10] bg-[#E8DFD6] overflow-hidden", children: (0, jsx_runtime_1.jsx)("img", { src: (0, editorialMedia_1.resolveEditorialMemoryPhoto)(activeMemory.id, activeMemory.imageUrl), alt: activeMemory.title, referrerPolicy: "no-referrer", style: { filter: (0, polaroidMemories_1.getPolaroidFilterPreset)(activeMemory.filter).cssFilter }, className: "w-full h-full object-cover" }) }), (0, jsx_runtime_1.jsx)("p", { className: "font-display text-base text-[#3B332E] leading-relaxed", children: activeMemory.story })] })) : ((0, jsx_runtime_1.jsxs)("div", { className: "bg-[#F5EFEA] border border-[#E4DAD1] p-6 sm:p-8 rounded space-y-4", children: [(0, jsx_runtime_1.jsx)("div", { className: "editorial-kicker", children: "Back-of-Print Note" }), (0, jsx_runtime_1.jsxs)("p", { className: "font-display italic text-lg text-[#1F1B18] leading-relaxed whitespace-pre-line", children: ["\u201C", activeMemory.story, "\u201D"] }), (0, jsx_runtime_1.jsxs)("div", { className: "text-xs text-[#6B615A]", children: ["Signed by ", activeMemory.author, " on ", activeMemory.date] })] })), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EAE1D8]", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center gap-2", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setIsFlipped((prev) => !prev), className: "px-3 py-1.5 rounded border border-[#D8CEC4] bg-white text-xs font-medium text-[#1F1B18] flex items-center gap-1.5 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.BookOpen, { size: 13, className: "text-[#7D3C46]" }), (0, jsx_runtime_1.jsx)("span", { children: isFlipped ? 'View Photograph' : 'Read Note Card' })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => void handleCycleFilter(activeMemory), className: "px-3 py-1.5 rounded border border-[#D8CEC4] bg-white text-xs font-medium text-[#1F1B18] flex items-center gap-1.5 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.SlidersHorizontal, { size: 13, className: "text-[#7D3C46]" }), (0, jsx_runtime_1.jsxs)("span", { children: ["Tone: ", (0, polaroidMemories_1.getPolaroidFilterPreset)(activeMemory.filter).label] })] }), activeMemory.associatedTrack && ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => handlePlayAssociatedTrack(activeMemory.associatedTrack), className: "px-3 py-1.5 rounded border border-[#D8CEC4] bg-white text-xs font-medium text-[#1F1B18] flex items-center gap-1.5 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Music, { size: 13, className: "text-[#7D3C46]" }), (0, jsx_runtime_1.jsx)("span", { children: activeMemory.associatedTrack })] }))] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => void handleDeleteMemory(activeMemory.id), className: "px-3 py-1.5 rounded border border-[#E2D8CF] text-xs font-medium text-[#7D3C46] hover:bg-[#F5EFEA] flex items-center gap-1.5 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Trash2, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: "Delete" })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-3 pt-2 border-t border-[#EAE1D8]", children: [(0, jsx_runtime_1.jsxs)("div", { className: "editorial-kicker", children: ["Margin Captions (", activeMemory.comments?.length || 0, ")"] }), activeMemory.comments && activeMemory.comments.length > 0 && ((0, jsx_runtime_1.jsx)("ul", { className: "space-y-2", children: activeMemory.comments.map((cmt) => ((0, jsx_runtime_1.jsxs)("li", { className: "flex items-start justify-between gap-3 bg-[#F5EFEA] border border-[#E4DAD1] px-3.5 py-2.5 rounded text-xs", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("p", { className: "text-[#1F1B18]", children: cmt.text }), (0, jsx_runtime_1.jsx)("span", { className: "text-[10px] text-[#8A8078]", children: cmt.createdAt })] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => void handleDeleteComment(activeMemory.id, cmt.id), "aria-label": "Delete caption", className: "text-[#8A8078] hover:text-[#7D3C46] cursor-pointer", children: (0, jsx_runtime_1.jsx)(lucide_react_1.X, { size: 13 }) })] }, cmt.id))) })), (0, jsx_runtime_1.jsxs)("form", { onSubmit: handleAddComment, className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)("input", { type: "text", maxLength: polaroidMemories_1.MAX_COMMENT_LENGTH, value: commentInput, onChange: (e) => setCommentInput(e.target.value), placeholder: "Write a margin note or caption...", className: "flex-1 editorial-input px-3 py-2 text-xs rounded" }), (0, jsx_runtime_1.jsxs)("button", { type: "submit", disabled: !commentInput.trim(), className: "px-4 py-2 bg-[#26201C] disabled:opacity-40 text-[#FAF7F2] text-xs font-medium rounded flex items-center gap-1.5 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.MessageSquarePlus, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: "Add Note" })] })] })] })] }) }))] }));
};
exports.MemoriesSection = MemoriesSection;
