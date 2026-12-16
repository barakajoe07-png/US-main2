"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PolaroidMemoryWall = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const lucide_react_1 = require("lucide-react");
const canvas_confetti_1 = __importDefault(require("canvas-confetti"));
const audioEngine_1 = require("../../utils/audioEngine");
const polaroidMemories_1 = require("../../utils/polaroidMemories");
const FirebaseProvider_1 = require("../FirebaseProvider");
const firebase_1 = require("../../firebase");
const PolaroidMemoryWall = ({ onClose, onPlayTrack, prefillPoem, }) => {
    const { user, isSyncActive } = (0, FirebaseProvider_1.useFirebase)();
    // Persistence state
    const [memories, setMemories] = (0, react_1.useState)(() => {
        try {
            const stored = localStorage.getItem(polaroidMemories_1.POLAROID_STORAGE_KEY);
            if (stored) {
                return (0, polaroidMemories_1.normalizeStoredMemories)(JSON.parse(stored));
            }
        }
        catch {
            // Fallback to defaults
        }
        return (0, polaroidMemories_1.normalizeStoredMemories)(null);
    });
    const [currentIndex, setCurrentIndex] = (0, react_1.useState)(0);
    const [isFlipped, setIsFlipped] = (0, react_1.useState)(false);
    const [isSlideshowRunning, setIsSlideshowRunning] = (0, react_1.useState)(false);
    const [viewMode, setViewMode] = (0, react_1.useState)('focus');
    const [isAddingNew, setIsAddingNew] = (0, react_1.useState)(Boolean(prefillPoem));
    const [commentDraft, setCommentDraft] = (0, react_1.useState)('');
    // New Memory Form State
    const [newTitle, setNewTitle] = (0, react_1.useState)(prefillPoem?.title || '');
    const [newDate, setNewDate] = (0, react_1.useState)('Today · Slappy Loft');
    const [newStory, setNewStory] = (0, react_1.useState)(prefillPoem?.body || '');
    const [newAuthor, setNewAuthor] = (0, react_1.useState)(prefillPoem?.author || 'Both');
    const [newCategory, setNewCategory] = (0, react_1.useState)('milestone');
    const [newImageUrl, setNewImageUrl] = (0, react_1.useState)('/images/bed_peace_poster_1793954947404.jpg');
    const currentMemory = memories[currentIndex] || memories[0] || null;
    const currentComments = currentMemory?.comments || [];
    const activeFilter = (0, polaroidMemories_1.getPolaroidFilterPreset)(currentMemory?.filter);
    // Save to localStorage whenever memories change
    (0, react_1.useEffect)(() => {
        try {
            localStorage.setItem(polaroidMemories_1.POLAROID_STORAGE_KEY, JSON.stringify(memories));
        }
        catch {
            // Ignore quota errors
        }
    }, [memories]);
    // Firestore real-time sync when authenticated
    (0, react_1.useEffect)(() => {
        if (!isSyncActive || !user)
            return;
        const unsub = (0, firebase_1.subscribeUserMemories)(user.uid, (cloudMemories) => {
            if (cloudMemories.length > 0) {
                setMemories(cloudMemories);
            }
        }, (err) => {
            console.warn('Polaroids cloud sync notice:', err.message);
        });
        return () => unsub();
    }, [isSyncActive, user]);
    // Clear draft when switching to a different polaroid
    (0, react_1.useEffect)(() => {
        setCommentDraft('');
    }, [currentMemory?.id]);
    // Handle Cycling
    const handleNext = (0, react_1.useCallback)(() => {
        if (memories.length <= 1)
            return;
        setIsFlipped(false);
        audioEngine_1.audioEngine.playSfx('pop');
        setCurrentIndex((prev) => (prev + 1) % memories.length);
    }, [memories.length]);
    const handlePrev = (0, react_1.useCallback)(() => {
        if (memories.length <= 1)
            return;
        setIsFlipped(false);
        audioEngine_1.audioEngine.playSfx('pop');
        setCurrentIndex((prev) => (prev - 1 + memories.length) % memories.length);
    }, [memories.length]);
    const handleFlip = (0, react_1.useCallback)(() => {
        if (!currentMemory)
            return;
        audioEngine_1.audioEngine.playSfx('pop');
        setIsFlipped((prev) => !prev);
    }, [currentMemory]);
    const handleLike = (0, react_1.useCallback)((e, id) => {
        e.stopPropagation();
        audioEngine_1.audioEngine.playSfx('purr');
        (0, canvas_confetti_1.default)({
            particleCount: 25,
            spread: 40,
            origin: { y: 0.6 },
        });
        let nextLikes = 1;
        setMemories((prev) => prev.map((m) => {
            if (m.id !== id)
                return m;
            nextLikes = m.likes + 1;
            return { ...m, likes: nextLikes };
        }));
        if (isSyncActive && user) {
            void (0, firebase_1.updateMemoryLikesInFirestore)(id, nextLikes).catch(() => { });
        }
    }, [isSyncActive, user]);
    const handleDeleteMemory = (0, react_1.useCallback)((e, memoryId) => {
        e.stopPropagation();
        audioEngine_1.audioEngine.playSfx('pop');
        setIsFlipped(false);
        const { memories: updated, nextIndex } = (0, polaroidMemories_1.deleteMemoryById)(memories, memoryId, currentIndex);
        setMemories(updated);
        setCurrentIndex(nextIndex);
        if (updated.length <= 1) {
            setIsSlideshowRunning(false);
        }
        if (isSyncActive && user) {
            void (0, firebase_1.deleteMemoryInFirestore)(memoryId).catch(() => { });
        }
    }, [memories, currentIndex, isSyncActive, user]);
    const handleRestoreDefaults = (0, react_1.useCallback)(() => {
        audioEngine_1.audioEngine.playSfx('portal');
        setMemories((0, polaroidMemories_1.normalizeStoredMemories)(null));
        setCurrentIndex(0);
        setIsFlipped(false);
    }, []);
    const handleAddComment = (0, react_1.useCallback)((e) => {
        e.preventDefault();
        if (!currentMemory || !commentDraft.trim())
            return;
        const nowLabel = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
        const { memories: updated, added } = (0, polaroidMemories_1.addCommentToMemory)(memories, currentMemory.id, commentDraft, nowLabel);
        if (!added)
            return;
        setMemories(updated);
        setCommentDraft('');
        audioEngine_1.audioEngine.playSfx('pop');
        if (isSyncActive && user) {
            const nextCount = (currentMemory.comments?.length || 0) + 1;
            void (0, firebase_1.updateMemoryCaptionInFirestore)(currentMemory.id, added.text, nextCount).catch(() => { });
        }
    }, [commentDraft, currentMemory, memories, isSyncActive, user]);
    const handleDeleteComment = (0, react_1.useCallback)((memoryId, commentId) => {
        audioEngine_1.audioEngine.playSfx('pop');
        setMemories((prev) => (0, polaroidMemories_1.deleteCommentFromMemory)(prev, memoryId, commentId));
    }, []);
    const handleCycleFilter = (0, react_1.useCallback)((e) => {
        if (e)
            e.stopPropagation();
        if (!currentMemory)
            return;
        audioEngine_1.audioEngine.playSfx('pop');
        const { memories: updated, nextFilter } = (0, polaroidMemories_1.cycleMemoryFilter)(memories, currentMemory.id);
        setMemories(updated);
        if (isSyncActive && user) {
            void (0, firebase_1.updateMemoryFilterInFirestore)(currentMemory.id, nextFilter.id).catch(() => { });
        }
    }, [currentMemory, memories, isSyncActive, user]);
    // Keyboard navigation
    (0, react_1.useEffect)(() => {
        const onKeyDown = (e) => {
            if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target?.tagName))
                return;
            if (e.key === 'ArrowRight') {
                e.preventDefault();
                handleNext();
            }
            else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                handlePrev();
            }
            else if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                handleFlip();
            }
            else if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [handleNext, handlePrev, handleFlip, onClose]);
    // Slideshow timer
    (0, react_1.useEffect)(() => {
        if (!isSlideshowRunning || memories.length <= 1)
            return;
        const timer = setInterval(() => {
            handleNext();
        }, 4500);
        return () => clearInterval(timer);
    }, [isSlideshowRunning, memories.length, handleNext]);
    // Handle Creating a new Polaroid
    const handleSaveNewPolaroid = (e) => {
        e.preventDefault();
        if (!newTitle.trim() || !newStory.trim())
            return;
        const newPol = {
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
        audioEngine_1.audioEngine.playSfx('portal');
        (0, canvas_confetti_1.default)({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
        if (isSyncActive && user) {
            void (0, firebase_1.saveMemoryToFirestore)(user.uid, newPol).catch(() => { });
        }
        // Reset fields
        setNewTitle('');
        setNewStory('');
    };
    return ((0, jsx_runtime_1.jsxs)("div", { className: "fixed inset-0 z-[70] isolate flex items-center justify-center p-3 sm:p-6 bg-black/65", children: [(0, jsx_runtime_1.jsx)("div", { className: "absolute inset-0 bg-black/55", onClick: onClose }), (0, jsx_runtime_1.jsxs)("div", { className: "relative z-10 isolate w-full max-w-4xl max-h-[92vh] flex flex-col cyber-hud-elevated bg-[#0c0818] border-cyan-500/40 rounded-2xl shadow-[0_25px_60px_rgba(0,0,0,0.85)] overflow-hidden", children: [(0, jsx_runtime_1.jsx)("div", { className: "cyber-corner-tl" }), (0, jsx_runtime_1.jsx)("div", { className: "cyber-corner-br" }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between px-4 sm:px-6 py-3 border-b border-cyan-500/25 bg-black/40", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2.5", children: [(0, jsx_runtime_1.jsx)("div", { className: "w-8 h-8 rounded-lg bg-rose-600/80 border border-rose-400 flex items-center justify-center text-white shadow-[0_0_10px_rgba(244,63,94,0.5)]", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Camera, { size: 16 }) }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)("h2", { className: "text-white text-sm sm:text-base tracking-wide font-black font-mono uppercase", children: "SLAPPY ARCHIVES \u00B7 POLAROID WALL" }), (0, jsx_runtime_1.jsxs)("span", { className: "text-[10px] font-mono text-cyan-400 px-1.5 py-0.5 rounded bg-black/50 border border-slate-700 hidden sm:inline", children: [memories.length, " MEMORIES"] })] }), (0, jsx_runtime_1.jsx)("p", { className: "text-slate-400 font-mono text-[10px] hidden sm:block mt-0.5", children: "CLICK PHOTO TO FLIP 3D CARD \u00B7 READ PERSONAL NOTES ON BACK" })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-1.5", children: [(0, jsx_runtime_1.jsxs)("button", { onClick: () => {
                                            setViewMode((prev) => (prev === 'focus' ? 'grid' : 'focus'));
                                            audioEngine_1.audioEngine.playSfx('pop');
                                        }, className: `px-2.5 py-1 text-[11px] font-mono font-bold rounded flex items-center gap-1.5 cursor-pointer transition-all game-rocker-btn ${viewMode === 'grid' ? 'active-cyan text-white' : 'text-slate-300'}`, title: viewMode === 'focus' ? 'View All Polaroids on Wall' : 'Inspect Single Polaroid', children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Maximize2, { size: 12, className: "text-cyan-400" }), (0, jsx_runtime_1.jsx)("span", { className: "hidden sm:inline", children: viewMode === 'focus' ? 'GRID VIEW' : 'FOCUS VIEW' })] }), (0, jsx_runtime_1.jsxs)("button", { onClick: () => {
                                            setIsSlideshowRunning(!isSlideshowRunning);
                                            audioEngine_1.audioEngine.playSfx(isSlideshowRunning ? 'pop' : 'bell');
                                        }, className: `px-2.5 py-1 text-[11px] font-mono font-bold rounded flex items-center gap-1.5 cursor-pointer transition-all game-rocker-btn ${isSlideshowRunning ? 'active-amber text-white' : 'text-slate-300'}`, title: "Automatically cycle through visual memories", children: [(0, jsx_runtime_1.jsx)("span", { className: `w-1.5 h-1.5 rounded-full ${isSlideshowRunning ? 'cyber-led-amber' : 'cyber-led-off'}` }), isSlideshowRunning ? (0, jsx_runtime_1.jsx)(lucide_react_1.Pause, { size: 12 }) : (0, jsx_runtime_1.jsx)(lucide_react_1.Play, { size: 12 }), (0, jsx_runtime_1.jsx)("span", { className: "hidden sm:inline", children: isSlideshowRunning ? 'PAUSE' : 'SLIDESHOW' })] }), (0, jsx_runtime_1.jsxs)("button", { onClick: () => {
                                            setIsAddingNew(!isAddingNew);
                                            audioEngine_1.audioEngine.playSfx('pop');
                                        }, className: "px-2.5 py-1 text-[11px] font-mono font-bold bg-rose-600/90 hover:bg-rose-500 text-white border border-rose-400 rounded flex items-center gap-1 cursor-pointer transition-all active:scale-95", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Plus, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { className: "hidden sm:inline", children: isAddingNew ? 'CANCEL' : '+ PIN PHOTO' })] }), (0, jsx_runtime_1.jsx)("button", { onClick: onClose, "aria-label": "Close Polaroid Memory Wall", className: "w-7 h-7 rounded bg-slate-900 border border-slate-700 hover:border-cyan-400 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer ml-1 transition-colors", title: "Close Memory Wall (Esc)", children: (0, jsx_runtime_1.jsx)(lucide_react_1.X, { size: 14 }) })] })] }), (0, jsx_runtime_1.jsx)("div", { className: "flex-1 overflow-y-auto p-4 sm:p-6 bg-[#0b0614] relative isolate", children: isAddingNew ? (
                        /* ================= FORM: PIN NEW POLAROID ================= */
                        (0, jsx_runtime_1.jsxs)("form", { onSubmit: handleSaveNewPolaroid, className: "max-w-xl mx-auto clay-surface p-5 space-y-3.5 border border-rose-500/30", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between pb-2 border-b border-slate-800", children: [(0, jsx_runtime_1.jsxs)("span", { className: "type-title text-white text-xs flex items-center gap-1.5", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Sparkles, { size: 14, className: "text-amber-400" }), "Pin a New Visual Polaroid to the Loft Wall"] }), (0, jsx_runtime_1.jsx)("span", { className: "type-meta text-slate-400 text-[10px]", children: "Saved to our universe" })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "type-kicker text-slate-300 block mb-1", children: "Memory Title" }), (0, jsx_runtime_1.jsx)("input", { type: "text", required: true, value: newTitle, onChange: (e) => setNewTitle(e.target.value), placeholder: "e.g. 3 AM Balcony Stargaze", className: "w-full clay-well px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-rose-500" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "type-kicker text-slate-300 block mb-1", children: "Date & Time" }), (0, jsx_runtime_1.jsx)("input", { type: "text", value: newDate, onChange: (e) => setNewDate(e.target.value), placeholder: "e.g. Nov 11, 2026 \u00B7 Midnight", className: "w-full clay-well px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none" })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "type-kicker text-slate-300 block mb-1", children: "Captured By" }), (0, jsx_runtime_1.jsxs)("select", { value: newAuthor, onChange: (e) => setNewAuthor(e.target.value), className: "w-full clay-well px-3.5 py-2 text-xs text-white focus:outline-none bg-slate-900", children: [(0, jsx_runtime_1.jsx)("option", { value: "Mr. Slappy", children: "Mr. Slappy (Him)" }), (0, jsx_runtime_1.jsx)("option", { value: "Mrs. Slappy", children: "Mrs. Slappy (Her)" }), (0, jsx_runtime_1.jsx)("option", { value: "Both", children: "Both of Us" })] })] })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "type-kicker text-slate-300 block mb-1", children: "Handwritten Note / Story" }), (0, jsx_runtime_1.jsx)("textarea", { required: true, rows: 3, value: newStory, onChange: (e) => setNewStory(e.target.value), placeholder: "What made this moment unforgettable, hilarious, or sweet?...", className: "w-full clay-well px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none leading-relaxed" })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "type-kicker text-slate-300 block mb-1", children: "Choose Artwork Preset" }), (0, jsx_runtime_1.jsx)("div", { className: "grid grid-cols-2 sm:grid-cols-5 gap-2", children: [
                                                { label: 'Cyber Lounge', url: '/images/slappy_vibes_poster_1793954947574.jpg' },
                                                { label: 'Bed Peace', url: '/images/bed_peace_poster_1793954947404.jpg' },
                                                { label: 'Nano Banana', url: '/images/nano_banana_art_1793954946983.jpg' },
                                                { label: 'Rooftop Diner', url: '/images/rooftop_burgers.jpg' },
                                                { label: 'Joshua Stars', url: '/images/joshua_tree_stars.jpg' },
                                            ].map((preset) => ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setNewImageUrl(preset.url), className: `p-1.5 rounded-xl text-center text-[11px] font-bold cursor-pointer transition-all ${newImageUrl === preset.url
                                                    ? 'clay-btn-yellow text-slate-950 ring-2 ring-amber-300'
                                                    : 'clay-well text-slate-300'}`, children: preset.label }, preset.url))) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex justify-end gap-2 pt-2", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setIsAddingNew(false), className: "px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white cursor-pointer", children: "Cancel" }), (0, jsx_runtime_1.jsx)("button", { type: "submit", className: "px-5 py-2 text-xs font-bold clay-btn-red text-white rounded-xl cursor-pointer", children: "Pin Polaroid to Wall" })] })] })) : !currentMemory ? (
                        /* ================= EMPTY STATE WHEN ALL MEMORIES ARE REMOVED ================= */
                        (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-col items-center justify-center min-h-[360px] text-center space-y-4 p-6", children: [(0, jsx_runtime_1.jsx)("div", { className: "w-14 h-14 rounded-2xl bg-slate-900/80 border border-cyan-500/30 flex items-center justify-center text-cyan-400", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Camera, { size: 26 }) }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-1 max-w-sm", children: [(0, jsx_runtime_1.jsx)("h3", { className: "text-sm font-mono font-bold text-white uppercase tracking-wide", children: "No Polaroid Memories Pinned" }), (0, jsx_runtime_1.jsx)("p", { className: "text-xs text-slate-400", children: "Your memory wall is clear. Pin a fresh Polaroid photo or restore the starter archive anytime." })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center justify-center gap-2.5", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => {
                                                setIsAddingNew(true);
                                                audioEngine_1.audioEngine.playSfx('pop');
                                            }, className: "px-4 py-2 text-xs font-mono font-bold bg-rose-600 hover:bg-rose-500 text-white border border-rose-400 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Plus, { size: 14 }), (0, jsx_runtime_1.jsx)("span", { children: "Pin New Photo" })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: handleRestoreDefaults, className: "px-4 py-2 text-xs font-mono font-bold bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.RotateCcw, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: "Restore Sample Memories" })] })] })] })) : viewMode === 'focus' ? (
                        /* ================= MODE 1: FOCUS POLAROID WITH TACTILE 3D FLIP ================= */
                        (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-col items-center justify-center", children: [(0, jsx_runtime_1.jsxs)("div", { className: "relative group select-none perspective-[1200px] mb-4", children: [(0, jsx_runtime_1.jsx)("div", { className: "absolute -top-3.5 left-1/2 -translate-x-1/2 z-20 w-24 h-5 shadow-sm transform -rotate-1 pointer-events-none", style: {
                                                backgroundColor: currentMemory.tapeColor || 'rgba(244, 63, 94, 0.75)',
                                                clipPath: 'polygon(5% 0%, 95% 0%, 100% 100%, 0% 100%)',
                                            } }), (0, jsx_runtime_1.jsx)("div", { className: "absolute -top-2 left-1/2 -translate-x-1/2 z-30 w-3.5 h-3.5 rounded-full bg-gradient-to-br from-amber-300 to-amber-600 shadow-md border border-amber-200" }), (0, jsx_runtime_1.jsxs)("div", { onClick: handleFlip, className: `relative w-[290px] sm:w-[340px] min-h-[385px] sm:min-h-[430px] transition-transform duration-500 transform-gpu cursor-pointer ${isFlipped ? 'rotate-y-180' : ''}`, style: {
                                                transformStyle: 'preserve-3d',
                                                transform: `${isFlipped ? 'rotateY(180deg)' : `rotate(${currentMemory.rotationDeg}deg)`}`,
                                            }, children: [(0, jsx_runtime_1.jsxs)("div", { className: "backface-hidden bg-[#faf7f2] text-slate-900 p-3.5 pb-4 rounded-md shadow-2xl border border-stone-300 flex flex-col justify-between", style: { backfaceVisibility: 'hidden' }, children: [(0, jsx_runtime_1.jsxs)("div", { className: "relative w-full aspect-square bg-slate-900 rounded-sm overflow-hidden shadow-inner group", children: [(0, jsx_runtime_1.jsx)("img", { src: currentMemory.imageUrl, alt: currentMemory.title, className: "w-full h-full object-cover select-none transition-[filter] duration-300", style: { filter: activeFilter.cssFilter }, loading: "eager" }), (0, jsx_runtime_1.jsx)("div", { className: `absolute inset-0 pointer-events-none transition-colors duration-300 ${activeFilter.overlayClass}` }), (0, jsx_runtime_1.jsx)("div", { className: "absolute top-2 right-2 bg-black/85 px-2 py-0.5 rounded text-[10px] font-mono font-bold text-amber-300 border border-white/20", children: currentMemory.author }), (0, jsx_runtime_1.jsx)("div", { className: "absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold gap-1.5", children: (0, jsx_runtime_1.jsx)(lucide_react_1.RotateCw, { size: 14, className: "animate-spin" }) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "pt-3 px-1", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between gap-2 mb-1", children: [(0, jsx_runtime_1.jsx)("h3", { className: "font-serif font-bold text-slate-900 text-sm tracking-tight truncate", children: currentMemory.title }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-1 shrink-0", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: (e) => handleLike(e, currentMemory.id), "aria-label": `Heart ${currentMemory.title}`, className: "flex items-center gap-1 text-xs text-rose-600 hover:scale-110 active:scale-95 transition-transform cursor-pointer p-0.5", title: "Heart this memory", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Heart, { size: 14, className: "fill-current text-rose-500" }), (0, jsx_runtime_1.jsx)("span", { className: "font-mono text-[11px] font-bold", children: currentMemory.likes })] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: (e) => handleDeleteMemory(e, currentMemory.id), "aria-label": `Delete memory "${currentMemory.title}"`, title: "Remove this memory", className: "p-1 rounded text-stone-400 hover:text-rose-600 hover:bg-rose-100/80 active:scale-95 transition-colors cursor-pointer", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Trash2, { size: 13 }) })] })] }), currentComments.length > 0 && ((0, jsx_runtime_1.jsxs)("p", { "data-testid": "polaroid-front-caption", className: "text-[11px] text-slate-700 font-serif italic bg-amber-100/70 border-l-2 border-rose-400 px-2 py-1 rounded-r mb-1.5 line-clamp-2", children: ["\u201C", currentComments[currentComments.length - 1].text, "\u201D"] })), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between text-[11px] text-stone-500 font-serif italic", children: [(0, jsx_runtime_1.jsx)("span", { children: currentMemory.date }), (0, jsx_runtime_1.jsx)("span", { className: "text-[10px] text-stone-400 font-mono uppercase tracking-wider", children: currentComments.length > 0
                                                                                ? `${currentComments.length} ${currentComments.length === 1 ? 'note' : 'notes'}`
                                                                                : 'Slappy Archives' })] })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "absolute inset-0 backface-hidden bg-[#f4ece1] text-slate-900 p-5 rounded-md shadow-2xl border border-stone-300 flex flex-col justify-between rotate-y-180", style: {
                                                        backfaceVisibility: 'hidden',
                                                        transform: 'rotateY(180deg)',
                                                    }, children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex-1 overflow-y-auto pr-1", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between pb-2 border-b border-stone-300 mb-3", children: [(0, jsx_runtime_1.jsx)("span", { className: "text-[10px] uppercase font-mono font-bold tracking-widest text-stone-500", children: "Handwritten Note" }), (0, jsx_runtime_1.jsxs)("span", { className: "text-[10px] font-mono bg-stone-300/60 px-2 py-0.5 rounded text-stone-700 font-bold", children: ["From: ", currentMemory.author] })] }), (0, jsx_runtime_1.jsxs)("p", { className: "font-serif italic text-slate-800 text-xs sm:text-sm leading-relaxed tracking-wide", children: ["\"", currentMemory.story, "\""] }), currentComments.length > 0 && ((0, jsx_runtime_1.jsxs)("div", { className: "mt-3 pt-2.5 border-t border-stone-300/80 space-y-1.5", children: [(0, jsx_runtime_1.jsxs)("span", { className: "text-[10px] uppercase font-mono font-bold tracking-wider text-rose-600 block", children: ["Captions & Comments (", currentComments.length, ")"] }), (0, jsx_runtime_1.jsx)("ul", { className: "space-y-1", children: currentComments.map((c) => ((0, jsx_runtime_1.jsxs)("li", { className: "text-[11px] font-serif italic text-slate-800 bg-white/60 px-2 py-1 rounded border border-stone-200", children: ["\u201C", c.text, "\u201D", ' ', (0, jsx_runtime_1.jsxs)("span", { className: "text-[9px] not-italic font-mono text-stone-400", children: ["\u00B7 ", c.createdAt] })] }, c.id))) })] }))] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-2 pt-3 border-t border-stone-300 text-stone-600 text-xs shrink-0", children: [currentMemory.associatedTrack && ((0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between", children: [(0, jsx_runtime_1.jsxs)("span", { className: "text-[11px] flex items-center gap-1 text-amber-700 font-bold", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Music, { size: 12 }), (0, jsx_runtime_1.jsxs)("span", { children: ["Track: ", currentMemory.associatedTrack] })] }), onPlayTrack && ((0, jsx_runtime_1.jsx)("button", { onClick: (e) => {
                                                                                e.stopPropagation();
                                                                                onPlayTrack('bed_peace_vibe');
                                                                                audioEngine_1.audioEngine.playSfx('pop');
                                                                            }, className: "text-[10px] underline font-bold cursor-pointer text-slate-800 hover:text-black", children: "Play Track \u266B" }))] })), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between text-[10px] text-stone-500", children: [(0, jsx_runtime_1.jsx)("span", { className: "font-serif", children: currentMemory.date }), (0, jsx_runtime_1.jsx)("span", { className: "font-bold text-rose-600", children: "Click to flip front" })] })] })] })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center justify-center gap-3 sm:gap-4 mt-1", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: handlePrev, "aria-label": "Previous Memory", className: "w-10 h-10 rounded-2xl clay-well flex items-center justify-center text-slate-200 hover:text-white cursor-pointer active:scale-95 transition-all", title: "Previous Memory (Left Arrow)", children: (0, jsx_runtime_1.jsx)(lucide_react_1.ChevronLeft, { size: 20 }) }), (0, jsx_runtime_1.jsxs)("div", { className: "text-center min-w-[130px]", children: [(0, jsx_runtime_1.jsxs)("span", { className: "type-title text-amber-300 text-xs font-mono font-bold block", children: [currentIndex + 1, " of ", memories.length] }), (0, jsx_runtime_1.jsx)("span", { className: "type-meta text-slate-400 text-[10px]", children: "Use Arrow Keys [\u2190 / \u2192]" })] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: handleNext, "aria-label": "Next Memory", className: "w-10 h-10 rounded-2xl clay-well flex items-center justify-center text-slate-200 hover:text-white cursor-pointer active:scale-95 transition-all", title: "Next Memory (Right Arrow)", children: (0, jsx_runtime_1.jsx)(lucide_react_1.ChevronRight, { size: 20 }) }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: handleCycleFilter, "data-testid": "polaroid-cycle-filter-btn", "aria-label": `Cycle film filter (current: ${activeFilter.label})`, className: `h-10 px-3 rounded-2xl border flex items-center gap-2 text-xs font-mono font-bold cursor-pointer active:scale-95 transition-all ${activeFilter.id !== 'original'
                                                ? 'bg-cyan-950/75 border-cyan-400/70 text-cyan-200 shadow-[0_0_12px_rgba(34,211,238,0.22)]'
                                                : 'clay-well border-slate-700/80 text-slate-200 hover:border-cyan-400/50 hover:text-white'}`, children: [(0, jsx_runtime_1.jsx)(lucide_react_1.SlidersHorizontal, { size: 13, className: "text-cyan-400 shrink-0" }), (0, jsx_runtime_1.jsx)("span", { children: activeFilter.label }), (0, jsx_runtime_1.jsx)("span", { className: "flex items-center gap-1 ml-0.5", "aria-hidden": "true", children: polaroidMemories_1.POLAROID_FILTERS.map((preset) => ((0, jsx_runtime_1.jsx)("span", { className: `w-1.5 h-1.5 rounded-full transition-colors ${preset.id === activeFilter.id ? 'bg-cyan-300' : 'bg-slate-600'}` }, preset.id))) })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "w-full max-w-md mt-4 rounded-xl border border-cyan-500/25 bg-black/45 p-3 space-y-2.5", children: [(0, jsx_runtime_1.jsxs)("form", { onSubmit: handleAddComment, className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)("label", { htmlFor: "polaroid-caption-input", className: "sr-only", children: "Add a short caption or comment" }), (0, jsx_runtime_1.jsx)("input", { id: "polaroid-caption-input", type: "text", maxLength: polaroidMemories_1.MAX_COMMENT_LENGTH, value: commentDraft, onChange: (e) => setCommentDraft(e.target.value), placeholder: "Add a short caption or comment...", className: "flex-1 min-w-0 clay-well px-3 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-cyan-400 rounded-lg" }), (0, jsx_runtime_1.jsx)("button", { type: "submit", disabled: !commentDraft.trim(), className: "px-3.5 py-2 text-xs font-mono font-bold rounded-lg bg-cyan-500/90 hover:bg-cyan-400 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed text-slate-950 transition-colors cursor-pointer shrink-0", children: "Add" })] }), currentComments.length > 0 ? ((0, jsx_runtime_1.jsx)("ul", { "data-testid": "polaroid-comments-list", className: "space-y-1.5 max-h-24 overflow-y-auto pr-1", children: currentComments.map((comment) => ((0, jsx_runtime_1.jsxs)("li", { className: "flex items-start justify-between gap-2 text-xs bg-slate-900/75 border border-slate-800 rounded-lg px-2.5 py-1.5", children: [(0, jsx_runtime_1.jsxs)("div", { className: "min-w-0", children: [(0, jsx_runtime_1.jsx)("span", { className: "text-slate-100 break-words", children: comment.text }), (0, jsx_runtime_1.jsx)("span", { className: "ml-2 text-[10px] font-mono text-slate-500", children: comment.createdAt })] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => handleDeleteComment(currentMemory.id, comment.id), "aria-label": `Delete comment "${comment.text}"`, className: "text-slate-500 hover:text-rose-400 p-0.5 cursor-pointer shrink-0 transition-colors", title: "Delete comment", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Trash2, { size: 12 }) })] }, comment.id))) })) : ((0, jsx_runtime_1.jsxs)("p", { className: "text-[11px] font-mono text-slate-400 flex items-center gap-1.5", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.MessageSquare, { size: 12, className: "text-cyan-400/70 shrink-0" }), (0, jsx_runtime_1.jsx)("span", { children: "No captions or comments on this memory yet." })] }))] })] })) : (
                        /* ================= MODE 2: CORKBOARD WALL / GALLERY GRID ================= */
                        (0, jsx_runtime_1.jsx)("div", { className: "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5 p-4 max-w-4xl mx-auto", children: memories.map((mem, idx) => {
                                const isSelected = idx === currentIndex;
                                const commentCount = mem.comments?.length || 0;
                                const memFilter = (0, polaroidMemories_1.getPolaroidFilterPreset)(mem.filter);
                                return ((0, jsx_runtime_1.jsxs)("div", { onClick: () => {
                                        setCurrentIndex(idx);
                                        setViewMode('focus');
                                        setIsFlipped(false);
                                        audioEngine_1.audioEngine.playSfx('pop');
                                    }, className: `w-full max-w-[200px] mx-auto group relative bg-[#faf7f2] text-slate-900 p-2.5 pb-3.5 rounded-sm shadow-xl border border-stone-300 cursor-pointer transition-all duration-200 hover:scale-105 hover:z-20 ${isSelected ? 'ring-2 ring-amber-400 scale-105 z-10' : ''}`, style: {
                                        transform: `rotate(${mem.rotationDeg}deg)`,
                                    }, children: [(0, jsx_runtime_1.jsx)("div", { className: "absolute -top-2 left-1/2 -translate-x-1/2 w-12 h-3.5 shadow-sm transform -rotate-1 pointer-events-none", style: {
                                                backgroundColor: mem.tapeColor || 'rgba(244, 63, 94, 0.7)',
                                            } }), (0, jsx_runtime_1.jsxs)("div", { className: "w-full aspect-square bg-slate-900 rounded-xs overflow-hidden mb-2 relative", children: [(0, jsx_runtime_1.jsx)("img", { src: mem.imageUrl, alt: mem.title, className: "w-full h-full object-cover", style: { filter: memFilter.cssFilter }, loading: "eager" }), (0, jsx_runtime_1.jsx)("div", { className: `absolute inset-0 pointer-events-none ${memFilter.overlayClass}` }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: (e) => handleDeleteMemory(e, mem.id), "aria-label": `Delete memory "${mem.title}"`, title: "Remove this memory", className: "absolute top-1.5 left-1.5 z-10 w-6 h-6 rounded bg-black/75 hover:bg-rose-600 text-slate-200 hover:text-white flex items-center justify-center border border-white/20 shadow-sm transition-colors cursor-pointer", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Trash2, { size: 11 }) }), (0, jsx_runtime_1.jsx)("div", { className: "absolute top-1 right-1 bg-black/60 px-1.5 py-0.2 rounded text-[9px] text-amber-300 font-mono", children: mem.author }), memFilter.id !== 'original' && ((0, jsx_runtime_1.jsx)("div", { className: "absolute bottom-1 left-1 bg-black/75 px-1.5 py-0.5 rounded text-[8px] text-cyan-300 font-mono uppercase tracking-wider border border-cyan-400/30", children: memFilter.label }))] }), (0, jsx_runtime_1.jsx)("div", { className: "truncate font-serif font-bold text-slate-900 text-[11px] leading-tight", children: mem.title }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between text-[9px] text-stone-500 font-serif italic mt-0.5", children: [(0, jsx_runtime_1.jsx)("span", { children: mem.date.split('·')[0] }), (0, jsx_runtime_1.jsxs)("span", { className: "flex items-center gap-1.5", children: [commentCount > 0 && ((0, jsx_runtime_1.jsxs)("span", { className: "flex items-center gap-0.5 text-cyan-700 font-bold not-italic font-mono", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.MessageSquare, { size: 9 }), " ", commentCount] })), (0, jsx_runtime_1.jsxs)("span", { className: "flex items-center gap-0.5 text-rose-500 font-bold", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Heart, { size: 9, className: "fill-current" }), " ", mem.likes] })] })] })] }, mem.id));
                            }) })) }), (0, jsx_runtime_1.jsxs)("div", { className: "px-4 py-2.5 border-t border-slate-800/80 bg-slate-950/60 flex items-center gap-2 overflow-x-auto scrollbar-none", children: [(0, jsx_runtime_1.jsx)("span", { className: "type-kicker text-slate-400 text-[10px] uppercase font-mono shrink-0 mr-1", children: "Filmstrip:" }), memories.map((m, i) => ((0, jsx_runtime_1.jsx)("button", { onClick: () => {
                                    setCurrentIndex(i);
                                    setIsFlipped(false);
                                    setViewMode('focus');
                                    audioEngine_1.audioEngine.playSfx('pop');
                                }, className: `shrink-0 w-12 h-12 rounded-lg overflow-hidden border transition-all cursor-pointer relative ${i === currentIndex
                                    ? 'border-amber-400 ring-2 ring-amber-400/50 scale-105'
                                    : 'border-slate-700 opacity-60 hover:opacity-100'}`, title: m.title, children: (0, jsx_runtime_1.jsx)("img", { src: m.imageUrl, alt: m.title, className: "w-full h-full object-cover", style: { filter: (0, polaroidMemories_1.getPolaroidFilterPreset)(m.filter).cssFilter } }) }, m.id)))] })] })] }));
};
exports.PolaroidMemoryWall = PolaroidMemoryWall;
