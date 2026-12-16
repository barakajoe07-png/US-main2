"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PoemsModal = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const lucide_react_1 = require("lucide-react");
const canvas_confetti_1 = __importDefault(require("canvas-confetti"));
const audioEngine_1 = require("../../utils/audioEngine");
const poems_1 = require("../../utils/poems");
const FirebaseProvider_1 = require("../FirebaseProvider");
const firebase_1 = require("../../firebase");
const PoemsModal = ({ onClose, onTurnIntoPolaroid }) => {
    const { user, isSyncActive } = (0, FirebaseProvider_1.useFirebase)();
    const [poems, setPoems] = (0, react_1.useState)(() => {
        try {
            const saved = localStorage.getItem(poems_1.POEMS_STORAGE_KEY);
            if (saved)
                return (0, poems_1.normalizeStoredPoems)(JSON.parse(saved));
        }
        catch {
            // Ignore storage errors
        }
        return poems_1.DEFAULT_POEMS.map((p) => ({ ...p }));
    });
    const [selectedId, setSelectedId] = (0, react_1.useState)(() => poems[0]?.id || '');
    const [moodFilter, setMoodFilter] = (0, react_1.useState)('all');
    const [favoritesOnly, setFavoritesOnly] = (0, react_1.useState)(false);
    const [searchQuery, setSearchQuery] = (0, react_1.useState)('');
    // Compose / Edit state
    const [isFormOpen, setIsFormOpen] = (0, react_1.useState)(false);
    const [editingPoemId, setEditingPoemId] = (0, react_1.useState)(null);
    const [draftTitle, setDraftTitle] = (0, react_1.useState)('');
    const [draftBody, setDraftBody] = (0, react_1.useState)('');
    const [draftMood, setDraftMood] = (0, react_1.useState)('bed_peace');
    const [draftAuthor, setDraftAuthor] = (0, react_1.useState)('Both');
    const [inspireTheme, setInspireTheme] = (0, react_1.useState)('');
    const [isInspiring, setIsInspiring] = (0, react_1.useState)(false);
    const [statusNote, setStatusNote] = (0, react_1.useState)(null);
    // Sync to localStorage
    (0, react_1.useEffect)(() => {
        try {
            localStorage.setItem(poems_1.POEMS_STORAGE_KEY, JSON.stringify(poems));
        }
        catch {
            // Ignore quota errors
        }
    }, [poems]);
    // Real-time Firestore listener when signed in
    (0, react_1.useEffect)(() => {
        if (!isSyncActive || !user)
            return;
        const unsub = (0, firebase_1.subscribeUserPoems)(user.uid, (cloudPoems) => {
            if (cloudPoems.length > 0) {
                setPoems(cloudPoems);
                setSelectedId((prev) => cloudPoems.some((p) => p.id === prev) ? prev : cloudPoems[0].id);
            }
        }, (err) => {
            console.warn('Poems cloud sync notice:', err.message);
        });
        return () => unsub();
    }, [isSyncActive, user]);
    // Keyboard Escape handler
    (0, react_1.useEffect)(() => {
        const onKeyDown = (e) => {
            if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target?.tagName))
                return;
            if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
            }
        };
        window.addEventListener('keydown', onKeyDown, true);
        return () => window.removeEventListener('keydown', onKeyDown, true);
    }, [onClose]);
    const filteredPoems = (0, react_1.useMemo)(() => (0, poems_1.filterPoems)(poems, moodFilter, searchQuery, favoritesOnly), [poems, moodFilter, searchQuery, favoritesOnly]);
    const selectedPoem = (0, react_1.useMemo)(() => filteredPoems.find((p) => p.id === selectedId) || filteredPoems[0] || poems[0] || null, [filteredPoems, selectedId, poems]);
    const stats = (0, react_1.useMemo)(() => (selectedPoem ? (0, poems_1.getPoemReadingStats)(selectedPoem.body) : { lines: 0, words: 0, stanzas: 0 }), [selectedPoem]);
    const handleOpenCompose = (0, react_1.useCallback)((existing) => {
        audioEngine_1.audioEngine.playSfx('pop');
        if (existing) {
            setEditingPoemId(existing.id);
            setDraftTitle(existing.title);
            setDraftBody(existing.body);
            setDraftMood(existing.mood);
            setDraftAuthor(existing.author);
        }
        else {
            setEditingPoemId(null);
            setDraftTitle('');
            setDraftBody('');
            setDraftMood('bed_peace');
            setDraftAuthor('Both');
        }
        setIsFormOpen(true);
    }, []);
    const handleInspireWithGemini = (0, react_1.useCallback)(async () => {
        if (isInspiring)
            return;
        setIsInspiring(true);
        setStatusNote('Weaving stanza ideas...');
        try {
            const res = await fetch('/api/poems/inspire', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    theme: inspireTheme || draftTitle || 'quiet Sunday sunlight & vinyl warmth',
                    mood: draftMood,
                    draftLines: draftBody.trim() || undefined,
                }),
            });
            const data = await res.json();
            if (data.title && !draftTitle.trim()) {
                setDraftTitle(String(data.title));
            }
            if (data.body) {
                setDraftBody((prev) => (prev.trim() ? `${prev.trim()}\n\n${data.body}` : String(data.body)));
                audioEngine_1.audioEngine.playSfx('bell');
                setStatusNote('Verse draft ready to personalize');
            }
        }
        catch {
            setStatusNote('Inspiration service busy — keep writing from the heart.');
        }
        finally {
            setIsInspiring(false);
        }
    }, [draftBody, draftMood, draftTitle, inspireTheme, isInspiring]);
    const handleSavePoem = async (e) => {
        e.preventDefault();
        if (!draftTitle.trim() || !draftBody.trim())
            return;
        if (editingPoemId) {
            const updatedCover = poems_1.POEM_MOOD_META[draftMood]?.accent || '#fbbf24';
            setPoems((prev) => prev.map((p) => p.id === editingPoemId
                ? {
                    ...p,
                    title: draftTitle.trim().slice(0, 120),
                    body: draftBody.trim().slice(0, 4000),
                    mood: draftMood,
                    author: draftAuthor,
                    coverColor: updatedCover,
                    updatedAt: 'Updated just now',
                }
                : p));
            setSelectedId(editingPoemId);
            setIsFormOpen(false);
            audioEngine_1.audioEngine.playSfx('pop');
            if (isSyncActive && user) {
                await (0, firebase_1.updatePoemContentInFirestore)(editingPoemId, {
                    title: draftTitle.trim(),
                    body: draftBody.trim(),
                    mood: draftMood,
                    author: draftAuthor,
                    coverColor: updatedCover,
                });
            }
            return;
        }
        const created = (0, poems_1.createPoemEntry)({
            title: draftTitle,
            body: draftBody,
            mood: draftMood,
            author: draftAuthor,
        });
        if (!created)
            return;
        setPoems((prev) => [created, ...prev]);
        setSelectedId(created.id);
        setIsFormOpen(false);
        audioEngine_1.audioEngine.playSfx('portal');
        (0, canvas_confetti_1.default)({ particleCount: 45, spread: 55, origin: { y: 0.65 } });
        if (isSyncActive && user) {
            await (0, firebase_1.savePoemToFirestore)(user.uid, created);
        }
    };
    const handleToggleFavorite = async (poem) => {
        audioEngine_1.audioEngine.playSfx('purr');
        const nextVal = !poem.isFavorite;
        setPoems((prev) => (0, poems_1.togglePoemFavoriteById)(prev, poem.id));
        if (isSyncActive && user) {
            try {
                await (0, firebase_1.togglePoemFavoriteInFirestore)(poem.id, nextVal);
            }
            catch {
                // Local state already updated; seed poems only exist locally until saved
            }
        }
    };
    const handleDeletePoem = async (poemId) => {
        audioEngine_1.audioEngine.playSfx('pop');
        const remaining = (0, poems_1.deletePoemById)(poems, poemId);
        setPoems(remaining);
        if (selectedId === poemId) {
            setSelectedId(remaining[0]?.id || '');
        }
        if (isSyncActive && user) {
            try {
                await (0, firebase_1.deletePoemInFirestore)(poemId);
            }
            catch {
                // Seed poems live locally unless previously saved to Firestore
            }
        }
    };
    const selectedMeta = selectedPoem ? poems_1.POEM_MOOD_META[selectedPoem.mood] : poems_1.POEM_MOOD_META.bed_peace;
    return ((0, jsx_runtime_1.jsxs)("div", { className: "fixed inset-0 z-[70] isolate flex items-center justify-center p-3 sm:p-6 bg-black/75", children: [(0, jsx_runtime_1.jsx)("div", { className: "absolute inset-0", onClick: onClose }), (0, jsx_runtime_1.jsxs)("div", { className: "relative z-10 isolate w-full max-w-5xl max-h-[92vh] flex flex-col cyber-hud-elevated bg-[#0c0818] border-amber-400/40 rounded-2xl shadow-2xl overflow-hidden", children: [(0, jsx_runtime_1.jsx)("div", { className: "cyber-corner-tl" }), (0, jsx_runtime_1.jsx)("div", { className: "cyber-corner-br" }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-amber-500/20 bg-black/50", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-3", children: [(0, jsx_runtime_1.jsx)("div", { className: "w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/60 flex items-center justify-center text-amber-300", children: (0, jsx_runtime_1.jsx)(lucide_react_1.BookOpen, { size: 18 }) }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)("h2", { className: "text-white text-sm sm:text-base font-black tracking-wide uppercase font-mono", children: "SLAPPY VERSE LIBRARY" }), (0, jsx_runtime_1.jsxs)("span", { className: "text-[10px] font-mono text-amber-300 px-2 py-0.5 rounded bg-amber-950/60 border border-amber-500/30", children: [poems.length, " POEMS"] }), isSyncActive && ((0, jsx_runtime_1.jsxs)("span", { className: "text-[10px] font-mono text-emerald-300 px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/30 flex items-center gap-1", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Cloud, { size: 10 }), (0, jsx_runtime_1.jsx)("span", { children: "SYNCED" })] }))] }), (0, jsx_runtime_1.jsx)("p", { className: "text-slate-400 text-[11px] font-mono", children: "Shared love poems, late-night verses & bedside stanzas" })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => handleOpenCompose(), "data-testid": "poems-compose-btn", className: "px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-mono font-black flex items-center gap-1.5 cursor-pointer transition-colors", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Plus, { size: 14 }), (0, jsx_runtime_1.jsx)("span", { children: "Write Poem" })] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: onClose, "aria-label": "Close Poems Collection", className: "w-8 h-8 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-400 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer", children: (0, jsx_runtime_1.jsx)(lucide_react_1.X, { size: 15 }) })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden bg-[#0a0613]", children: [(0, jsx_runtime_1.jsxs)("aside", { className: "w-full md:w-80 border-b md:border-b-0 md:border-r border-slate-800/80 flex flex-col bg-[#0e0a1a] max-h-60 md:max-h-none", children: [(0, jsx_runtime_1.jsxs)("div", { className: "p-3 space-y-2.5 border-b border-slate-800/70", children: [(0, jsx_runtime_1.jsxs)("div", { className: "relative", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Search, { size: 13, className: "absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" }), (0, jsx_runtime_1.jsx)("input", { type: "text", value: searchQuery, onChange: (e) => setSearchQuery(e.target.value), placeholder: "Search titles or lines...", className: "w-full clay-well pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-400 rounded-lg" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-1.5 flex-wrap pb-0.5", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setMoodFilter('all'), className: `px-2 py-1 rounded text-[10px] font-mono font-bold whitespace-nowrap cursor-pointer border ${moodFilter === 'all'
                                                            ? 'bg-amber-400 text-slate-950 border-amber-300'
                                                            : 'bg-slate-900 text-slate-300 border-slate-700 hover:text-white'}`, children: "All" }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setFavoritesOnly((prev) => !prev), className: `px-2 py-1 rounded text-[10px] font-mono font-bold whitespace-nowrap cursor-pointer border flex items-center gap-1 ${favoritesOnly
                                                            ? 'bg-rose-600 text-white border-rose-400'
                                                            : 'bg-slate-900 text-slate-300 border-slate-700 hover:text-white'}`, children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Heart, { size: 10, className: favoritesOnly ? 'fill-current' : '' }), (0, jsx_runtime_1.jsx)("span", { children: "Favs" })] }), Object.keys(poems_1.POEM_MOOD_META).map((mKey) => ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setMoodFilter(mKey), className: `px-2 py-1 rounded text-[10px] font-mono font-bold whitespace-nowrap cursor-pointer border ${moodFilter === mKey
                                                            ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                                                            : 'bg-slate-900 text-slate-300 border-slate-700 hover:text-white'}`, children: poems_1.POEM_MOOD_META[mKey].label }, mKey)))] })] }), (0, jsx_runtime_1.jsx)("div", { className: "flex-1 overflow-y-auto p-2.5 space-y-2", children: filteredPoems.length === 0 ? ((0, jsx_runtime_1.jsx)("div", { className: "text-center py-8 px-3 text-xs text-slate-400 font-mono", children: "No poems match this filter. Write a new verse or clear filters." })) : (filteredPoems.map((poem) => {
                                            const isActive = selectedPoem?.id === poem.id && !isFormOpen;
                                            const meta = poems_1.POEM_MOOD_META[poem.mood] || poems_1.POEM_MOOD_META.bed_peace;
                                            return ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => {
                                                    setSelectedId(poem.id);
                                                    setIsFormOpen(false);
                                                    audioEngine_1.audioEngine.playSfx('pop');
                                                }, className: `w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${isActive
                                                    ? 'bg-amber-950/35 border-amber-400/70 shadow-lg'
                                                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-600'}`, children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-start justify-between gap-2", children: [(0, jsx_runtime_1.jsx)("span", { className: "font-serif font-bold text-white text-xs sm:text-sm line-clamp-1", children: poem.title }), poem.isFavorite && ((0, jsx_runtime_1.jsx)(lucide_react_1.Heart, { size: 12, className: "text-rose-400 fill-rose-400 shrink-0 mt-0.5" }))] }), (0, jsx_runtime_1.jsx)("p", { className: "text-[11px] text-slate-400 font-serif italic line-clamp-2 mt-1", children: poem.body.split('\n')[0] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between mt-2 text-[10px] font-mono", children: [(0, jsx_runtime_1.jsx)("span", { className: `px-1.5 py-0.5 rounded border ${meta.badgeClass}`, children: meta.label }), (0, jsx_runtime_1.jsx)("span", { className: "text-slate-400", children: poem.author })] })] }, poem.id));
                                        })) })] }), (0, jsx_runtime_1.jsx)("section", { className: "flex-1 overflow-y-auto p-5 sm:p-7 flex flex-col justify-between", children: isFormOpen ? ((0, jsx_runtime_1.jsxs)("form", { onSubmit: handleSavePoem, className: "max-w-2xl mx-auto w-full space-y-4", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between pb-2.5 border-b border-slate-800", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Feather, { size: 16, className: "text-amber-400" }), (0, jsx_runtime_1.jsx)("h3", { className: "text-sm font-mono font-black text-white uppercase", children: editingPoemId ? 'Edit Poem Stanza' : 'Compose New Verse' })] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setIsFormOpen(false), className: "text-xs font-mono text-slate-400 hover:text-white cursor-pointer", children: "Cancel" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "rounded-xl bg-amber-950/25 border border-amber-500/30 p-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2", children: [(0, jsx_runtime_1.jsx)("input", { type: "text", value: inspireTheme, onChange: (e) => setInspireTheme(e.target.value), placeholder: "Optional prompt theme (e.g. midnight ramen, coastal sunset)...", className: "flex-1 clay-well px-3 py-1.5 text-xs text-white placeholder-slate-400 focus:outline-none rounded-lg" }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: handleInspireWithGemini, disabled: isInspiring, className: "px-3.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 text-xs font-mono font-black flex items-center justify-center gap-1.5 cursor-pointer shrink-0", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Sparkles, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: isInspiring ? 'Writing...' : 'Co-Write Stanza' })] })] }), statusNote && ((0, jsx_runtime_1.jsx)("p", { className: "text-[11px] font-mono text-cyan-300", children: statusNote })), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "type-kicker text-slate-300 block mb-1", children: "Poem Title" }), (0, jsx_runtime_1.jsx)("input", { type: "text", required: true, maxLength: 120, value: draftTitle, onChange: (e) => setDraftTitle(e.target.value), placeholder: "e.g. Tea Kettle at Dawn", className: "w-full clay-well px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-400 rounded-xl" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "type-kicker text-slate-300 block mb-1", children: "Atmosphere Mood" }), (0, jsx_runtime_1.jsx)("select", { value: draftMood, onChange: (e) => setDraftMood(e.target.value), className: "w-full clay-well px-3.5 py-2 text-xs text-white bg-slate-950 focus:outline-none rounded-xl", children: Object.keys(poems_1.POEM_MOOD_META).map((mKey) => ((0, jsx_runtime_1.jsx)("option", { value: mKey, children: poems_1.POEM_MOOD_META[mKey].label }, mKey))) })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "type-kicker text-slate-300 block mb-1", children: "Author" }), (0, jsx_runtime_1.jsxs)("select", { value: draftAuthor, onChange: (e) => setDraftAuthor(e.target.value), className: "w-full clay-well px-3.5 py-2 text-xs text-white bg-slate-950 focus:outline-none rounded-xl", children: [(0, jsx_runtime_1.jsx)("option", { value: "Both", children: "Both of Us" }), (0, jsx_runtime_1.jsx)("option", { value: "Mr. Slappy", children: "Mr. Slappy" }), (0, jsx_runtime_1.jsx)("option", { value: "Mrs. Slappy", children: "Mrs. Slappy" })] })] })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "type-kicker text-slate-300 block mb-1", children: "Stanzas & Lines" }), (0, jsx_runtime_1.jsx)("textarea", { required: true, rows: 7, maxLength: 4000, value: draftBody, onChange: (e) => setDraftBody(e.target.value), placeholder: "Write your lines here...", className: "w-full clay-well px-4 py-3 text-sm font-serif text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-400 rounded-xl leading-relaxed" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex justify-end gap-2 pt-2", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setIsFormOpen(false), className: "px-4 py-2 text-xs font-mono text-slate-400 hover:text-white cursor-pointer", children: "Cancel" }), (0, jsx_runtime_1.jsx)("button", { type: "submit", className: "px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono font-black text-xs cursor-pointer", children: editingPoemId ? 'Update Poem' : 'Save to Collection' })] })] })) : selectedPoem ? ((0, jsx_runtime_1.jsx)("div", { className: "max-w-2xl mx-auto w-full space-y-6", children: (0, jsx_runtime_1.jsxs)("article", { className: `rounded-2xl border border-amber-500/25 bg-gradient-to-br ${selectedMeta.coverGradient} p-6 sm:p-8 shadow-2xl space-y-5`, children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("span", { className: `inline-block px-2 py-0.5 rounded border text-[10px] font-mono font-bold mb-2 ${selectedMeta.badgeClass}`, children: selectedMeta.label }), (0, jsx_runtime_1.jsx)("h3", { className: "text-xl sm:text-2xl font-serif font-bold text-white leading-tight", children: selectedPoem.title }), (0, jsx_runtime_1.jsxs)("div", { className: "text-xs font-mono text-slate-400 mt-1", children: ["By ", selectedPoem.author, " \u00B7 ", selectedPoem.updatedAt] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-1.5", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => handleToggleFavorite(selectedPoem), "aria-label": "Toggle favorite poem", className: `p-2 rounded-lg border cursor-pointer transition-colors ${selectedPoem.isFavorite
                                                                    ? 'bg-rose-600/80 border-rose-400 text-white'
                                                                    : 'bg-black/40 border-slate-700 text-slate-300 hover:text-white'}`, children: (0, jsx_runtime_1.jsx)(lucide_react_1.Heart, { size: 15, className: selectedPoem.isFavorite ? 'fill-current' : '' }) }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => handleOpenCompose(selectedPoem), "aria-label": "Edit poem", className: "p-2 rounded-lg bg-black/40 border border-slate-700 hover:border-cyan-400 text-slate-300 hover:text-white cursor-pointer", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Edit3, { size: 15 }) }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => handleDeletePoem(selectedPoem.id), "aria-label": `Delete poem "${selectedPoem.title}"`, className: "p-2 rounded-lg bg-black/40 border border-slate-700 hover:border-rose-400 text-slate-300 hover:text-rose-400 cursor-pointer", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Trash2, { size: 15 }) })] })] }), (0, jsx_runtime_1.jsx)("div", { className: "font-serif text-base sm:text-lg text-slate-100 leading-loose whitespace-pre-line tracking-wide", children: selectedPoem.body }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10 text-[11px] font-mono text-slate-400", children: [(0, jsx_runtime_1.jsxs)("div", { children: [stats.stanzas, " ", stats.stanzas === 1 ? 'stanza' : 'stanzas', " \u00B7 ", stats.lines, " lines \u00B7 ", stats.words, " words"] }), onTurnIntoPolaroid && ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => onTurnIntoPolaroid(selectedPoem), className: "px-3 py-1.5 rounded-lg bg-rose-600/85 hover:bg-rose-500 text-white font-bold flex items-center gap-1.5 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Camera, { size: 12 }), (0, jsx_runtime_1.jsx)("span", { children: "Pin as Polaroid Memory" })] }))] })] }) })) : ((0, jsx_runtime_1.jsxs)("div", { className: "flex-1 flex flex-col items-center justify-center text-center py-12 space-y-3", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.BookOpen, { size: 32, className: "text-amber-400" }), (0, jsx_runtime_1.jsx)("h3", { className: "text-base font-bold text-white", children: "Your Bookshelf is Empty" }), (0, jsx_runtime_1.jsx)("p", { className: "text-xs text-slate-400 max-w-sm", children: "Start your shared anthology by composing your first verse together." }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => handleOpenCompose(), className: "px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-mono font-black text-xs cursor-pointer", children: "Write First Poem" })] })) })] })] })] }));
};
exports.PoemsModal = PoemsModal;
