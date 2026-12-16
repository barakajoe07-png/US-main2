"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PoemsSection = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const lucide_react_1 = require("lucide-react");
const canvas_confetti_1 = __importDefault(require("canvas-confetti"));
const poems_1 = require("../../utils/poems");
const editorialMedia_1 = require("../../utils/editorialMedia");
const audioEngine_1 = require("../../utils/audioEngine");
const FirebaseProvider_1 = require("../FirebaseProvider");
const firebase_1 = require("../../firebase");
const PoemsSection = ({ poems, onChangePoems, onTurnIntoMemory, }) => {
    const { user, isSyncActive } = (0, FirebaseProvider_1.useFirebase)();
    const [moodFilter, setMoodFilter] = (0, react_1.useState)('all');
    const [favoritesOnly, setFavoritesOnly] = (0, react_1.useState)(false);
    const [searchQuery, setSearchQuery] = (0, react_1.useState)('');
    // Compose / Edit Drawer State
    const [isFormOpen, setIsFormOpen] = (0, react_1.useState)(false);
    const [editingPoemId, setEditingPoemId] = (0, react_1.useState)(null);
    const [draftTitle, setDraftTitle] = (0, react_1.useState)('');
    const [draftBody, setDraftBody] = (0, react_1.useState)('');
    const [draftMood, setDraftMood] = (0, react_1.useState)('bed_peace');
    const [draftAuthor, setDraftAuthor] = (0, react_1.useState)('Both');
    const [inspireTheme, setInspireTheme] = (0, react_1.useState)('');
    const [isInspiring, setIsInspiring] = (0, react_1.useState)(false);
    const [statusNote, setStatusNote] = (0, react_1.useState)(null);
    const filteredPoems = (0, react_1.useMemo)(() => (0, poems_1.filterPoems)(poems, moodFilter, searchQuery, favoritesOnly), [poems, moodFilter, searchQuery, favoritesOnly]);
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
        setStatusNote(null);
        setIsFormOpen(true);
    }, []);
    const handleInspireWithGemini = (0, react_1.useCallback)(async () => {
        if (isInspiring)
            return;
        setIsInspiring(true);
        setStatusNote('Composing a gentle draft...');
        try {
            const res = await fetch('/api/poems/inspire', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    theme: inspireTheme || draftTitle || 'slow Sunday morning coffee and quiet love',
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
                setStatusNote('Stanza suggestion added below — edit freely to make it yours.');
            }
        }
        catch {
            setStatusNote('Draft helper is resting — write straight from the heart.');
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
            onChangePoems((prev) => prev.map((p) => p.id === editingPoemId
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
            setIsFormOpen(false);
            audioEngine_1.audioEngine.playSfx('pop');
            if (isSyncActive && user) {
                await (0, firebase_1.updatePoemContentInFirestore)(editingPoemId, {
                    title: draftTitle.trim(),
                    body: draftBody.trim(),
                    mood: draftMood,
                    author: draftAuthor,
                    coverColor: updatedCover,
                }).catch(() => { });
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
        onChangePoems((prev) => [created, ...prev]);
        setIsFormOpen(false);
        audioEngine_1.audioEngine.playSfx('portal');
        (0, canvas_confetti_1.default)({ particleCount: 35, spread: 50, origin: { y: 0.6 } });
        if (isSyncActive && user) {
            await (0, firebase_1.savePoemToFirestore)(user.uid, created).catch(() => { });
        }
    };
    const handleToggleFavorite = async (poem) => {
        audioEngine_1.audioEngine.playSfx('purr');
        const nextVal = !poem.isFavorite;
        onChangePoems((prev) => (0, poems_1.togglePoemFavoriteById)(prev, poem.id));
        if (isSyncActive && user) {
            await (0, firebase_1.togglePoemFavoriteInFirestore)(poem.id, nextVal).catch(() => { });
        }
    };
    const handleDeletePoem = async (poemId) => {
        audioEngine_1.audioEngine.playSfx('pop');
        onChangePoems((prev) => (0, poems_1.deletePoemById)(prev, poemId));
        if (isSyncActive && user) {
            await (0, firebase_1.deletePoemInFirestore)(poemId).catch(() => { });
        }
    };
    return ((0, jsx_runtime_1.jsxs)("div", { className: "max-w-5xl mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-10", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-col sm:flex-row sm:items-end justify-between gap-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "space-y-2.5", children: [(0, jsx_runtime_1.jsx)("div", { className: "editorial-kicker", children: "03 / Poems" }), (0, jsx_runtime_1.jsx)("h1", { className: "font-display text-3xl sm:text-5xl font-normal tracking-tight text-[#1F1B18]", children: "Some things deserve a page." }), (0, jsx_runtime_1.jsx)("p", { className: "text-sm sm:text-[15px] text-[#5C534D]", children: "Love notes, midnight thoughts, and words we couldn't leave unsaid." })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => handleOpenCompose(), "data-testid": "poems-compose-btn", className: "px-5 py-2.5 bg-[#26201C] hover:bg-[#3A312B] text-[#FAF7F2] text-xs font-medium rounded flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto transition-colors", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Plus, { size: 14 }), (0, jsx_runtime_1.jsx)("span", { children: "Write Poem" })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-col md:flex-row md:items-center justify-between gap-3 pb-6 border-b border-[#E2D8CF]", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-1.5 flex-wrap", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setMoodFilter('all'), className: `px-2.5 py-1.5 rounded text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${moodFilter === 'all'
                                    ? 'bg-[#26201C] text-[#FAF7F2]'
                                    : 'bg-[#FAF7F2] text-[#5C534D] border border-[#E2D8CF] hover:text-[#1F1B18]'}`, children: ["All (", poems.length, ")"] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setFavoritesOnly((prev) => !prev), className: `px-2.5 py-1.5 rounded text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 transition-colors ${favoritesOnly
                                    ? 'bg-[#7D3C46] text-white'
                                    : 'bg-[#FAF7F2] text-[#5C534D] border border-[#E2D8CF] hover:text-[#1F1B18]'}`, children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Heart, { size: 12, className: favoritesOnly ? 'fill-current' : '' }), (0, jsx_runtime_1.jsx)("span", { children: "Favorites" })] }), Object.keys(poems_1.POEM_MOOD_META).map((mKey) => ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setMoodFilter(mKey), className: `px-2.5 py-1.5 rounded text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${moodFilter === mKey
                                    ? 'bg-[#26201C] text-[#FAF7F2]'
                                    : 'bg-[#FAF7F2] text-[#5C534D] border border-[#E2D8CF] hover:text-[#1F1B18]'}`, children: poems_1.POEM_MOOD_META[mKey].label }, mKey)))] }), (0, jsx_runtime_1.jsxs)("div", { className: "relative w-full md:w-52 shrink-0", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Search, { size: 13, className: "absolute left-3 top-1/2 -translate-y-1/2 text-[#8A8078]" }), (0, jsx_runtime_1.jsx)("input", { type: "text", value: searchQuery, onChange: (e) => setSearchQuery(e.target.value), placeholder: "Search poems...", "aria-label": "Search poems", className: "w-full editorial-input pl-8 pr-3 py-1.5 text-xs rounded" })] })] }), isFormOpen && ((0, jsx_runtime_1.jsxs)("form", { onSubmit: handleSavePoem, className: "editorial-card p-6 sm:p-8 space-y-5", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between border-b border-[#E5DDD5] pb-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Feather, { size: 16, className: "text-[#7D3C46]" }), (0, jsx_runtime_1.jsx)("h2", { className: "font-display text-xl text-[#1F1B18]", children: editingPoemId ? 'Revise Poem' : 'Write a New Page' })] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setIsFormOpen(false), className: "text-xs font-medium text-[#6B615A] hover:text-[#1F1B18] cursor-pointer", children: "Cancel" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "bg-[#F5EFEA] border border-[#E4DAD1] p-3.5 rounded flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5", children: [(0, jsx_runtime_1.jsx)("input", { type: "text", value: inspireTheme, onChange: (e) => setInspireTheme(e.target.value), placeholder: "Optional theme prompt (e.g. rainy Sunday coffee, highway lights)...", className: "flex-1 editorial-input px-3 py-2 text-xs rounded" }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: handleInspireWithGemini, disabled: isInspiring, className: "px-4 py-2 rounded bg-[#7D3C46] hover:bg-[#662F38] disabled:opacity-50 text-white text-xs font-medium flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Sparkles, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: isInspiring ? 'Writing...' : 'Co-Write Stanza' })] })] }), statusNote && (0, jsx_runtime_1.jsx)("p", { className: "text-xs text-[#7D3C46]", children: statusNote }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { htmlFor: "poem-title-input", className: "block text-xs font-medium text-[#5C534D] mb-1.5", children: "Title" }), (0, jsx_runtime_1.jsx)("input", { id: "poem-title-input", type: "text", required: true, maxLength: 120, value: draftTitle, onChange: (e) => setDraftTitle(e.target.value), placeholder: "e.g. The quiet kind", className: "w-full editorial-input px-3.5 py-2.5 text-sm rounded font-display" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { htmlFor: "poem-mood-select", className: "block text-xs font-medium text-[#5C534D] mb-1.5", children: "Atmosphere" }), (0, jsx_runtime_1.jsx)("select", { id: "poem-mood-select", value: draftMood, onChange: (e) => setDraftMood(e.target.value), className: "w-full editorial-input px-3 py-2 text-xs rounded", children: Object.keys(poems_1.POEM_MOOD_META).map((mKey) => ((0, jsx_runtime_1.jsx)("option", { value: mKey, children: poems_1.POEM_MOOD_META[mKey].label }, mKey))) })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { htmlFor: "poem-author-select", className: "block text-xs font-medium text-[#5C534D] mb-1.5", children: "Author" }), (0, jsx_runtime_1.jsxs)("select", { id: "poem-author-select", value: draftAuthor, onChange: (e) => setDraftAuthor(e.target.value), className: "w-full editorial-input px-3 py-2 text-xs rounded", children: [(0, jsx_runtime_1.jsx)("option", { value: "Both", children: "Both of Us" }), (0, jsx_runtime_1.jsx)("option", { value: "Mr. Slappy", children: "Mr. Slappy" }), (0, jsx_runtime_1.jsx)("option", { value: "Mrs. Slappy", children: "Mrs. Slappy" })] })] })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { htmlFor: "poem-body-input", className: "block text-xs font-medium text-[#5C534D] mb-1.5", children: "Verse & Stanzas" }), (0, jsx_runtime_1.jsx)("textarea", { id: "poem-body-input", required: true, rows: 7, maxLength: 4000, value: draftBody, onChange: (e) => setDraftBody(e.target.value), placeholder: "Write your lines here...", className: "w-full editorial-input px-4 py-3 text-base font-display rounded leading-relaxed" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex justify-end gap-2.5 pt-2", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setIsFormOpen(false), className: "px-4 py-2 text-xs font-medium text-[#6B615A] hover:text-[#1F1B18] cursor-pointer", children: "Cancel" }), (0, jsx_runtime_1.jsx)("button", { type: "submit", className: "px-5 py-2 rounded bg-[#26201C] hover:bg-[#3A312B] text-[#FAF7F2] text-xs font-medium cursor-pointer", children: editingPoemId ? 'Save Changes' : 'Publish to Anthology' })] })] })), filteredPoems.length === 0 ? ((0, jsx_runtime_1.jsxs)("div", { className: "editorial-card p-12 text-center space-y-4", children: [(0, jsx_runtime_1.jsx)("h2", { className: "font-display text-2xl text-[#1F1B18]", children: "No matching pages" }), (0, jsx_runtime_1.jsx)("p", { className: "text-sm text-[#6B615A] max-w-sm mx-auto", children: "Try clearing your search filter or write a fresh love note for the collection." }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => handleOpenCompose(), className: "px-5 py-2.5 bg-[#26201C] text-[#FAF7F2] text-xs font-medium rounded cursor-pointer", children: "Write First Page" })] })) : ((0, jsx_runtime_1.jsx)("div", { className: "space-y-8", children: filteredPoems.map((poem) => {
                    const media = (0, editorialMedia_1.resolveEditorialPoemPhoto)(poem.id, poem.mood);
                    const stats = (0, poems_1.getPoemReadingStats)(poem.body);
                    const moodLabel = poems_1.POEM_MOOD_META[poem.mood]?.label || 'Bed Peace';
                    return ((0, jsx_runtime_1.jsxs)("article", { className: "editorial-card p-5 sm:p-8 space-y-6", children: [(0, jsx_runtime_1.jsx)("div", { className: "w-full aspect-[16/7] min-h-[190px] bg-[#E8DFD6] overflow-hidden", children: (0, jsx_runtime_1.jsx)("img", { src: media.src, alt: poem.title, referrerPolicy: "no-referrer", className: "w-full h-full object-cover" }) }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-3.5 max-w-2xl", children: [(0, jsx_runtime_1.jsx)("div", { className: "editorial-kicker text-[10px]", children: media.kicker }), (0, jsx_runtime_1.jsx)("h2", { className: "font-display text-2xl sm:text-[28px] font-normal text-[#1F1B18] leading-snug", children: poem.title }), (0, jsx_runtime_1.jsx)("p", { className: "font-display text-base sm:text-[17px] text-[#3B332E] leading-[1.75] whitespace-pre-line", children: poem.body })] }), (0, jsx_runtime_1.jsxs)("div", { className: "pt-4 border-t border-[#EAE1D8] flex flex-wrap items-center justify-between gap-4 text-xs text-[#8A8078]", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center gap-2", children: [(0, jsx_runtime_1.jsx)("span", { className: "text-[#4A423D]", children: media.signature }), (0, jsx_runtime_1.jsx)("span", { "aria-hidden": "true", children: "\u00B7" }), (0, jsx_runtime_1.jsxs)("span", { children: ["By ", poem.author] }), (0, jsx_runtime_1.jsx)("span", { "aria-hidden": "true", children: "\u00B7" }), (0, jsx_runtime_1.jsx)("span", { children: moodLabel }), (0, jsx_runtime_1.jsx)("span", { "aria-hidden": "true", children: "\u00B7" }), (0, jsx_runtime_1.jsxs)("span", { className: "font-mono text-[11px]", children: [stats.stanzas, " ", stats.stanzas === 1 ? 'stanza' : 'stanzas', ", ", stats.words, " words"] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => handleToggleFavorite(poem), "aria-label": `Favorite poem "${poem.title}"`, className: `p-2 rounded border transition-colors cursor-pointer ${poem.isFavorite
                                                    ? 'border-[#7D3C46] bg-[#7D3C46]/10 text-[#7D3C46]'
                                                    : 'border-[#E2D8CF] text-[#6B615A] hover:text-[#1F1B18]'}`, children: (0, jsx_runtime_1.jsx)(lucide_react_1.Heart, { size: 14, className: poem.isFavorite ? 'fill-current' : '' }) }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => handleOpenCompose(poem), "aria-label": `Edit poem "${poem.title}"`, className: "p-2 rounded border border-[#E2D8CF] text-[#6B615A] hover:text-[#1F1B18] transition-colors cursor-pointer", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Edit3, { size: 14 }) }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => handleDeletePoem(poem.id), "aria-label": `Delete poem "${poem.title}"`, className: "p-2 rounded border border-[#E2D8CF] text-[#6B615A] hover:text-[#7D3C46] transition-colors cursor-pointer", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Trash2, { size: 14 }) }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => onTurnIntoMemory(poem), className: "px-3 py-1.5 rounded border border-[#D8CEC4] bg-white hover:border-[#7D3C46] text-[#1F1B18] text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Camera, { size: 13, className: "text-[#7D3C46]" }), (0, jsx_runtime_1.jsx)("span", { children: "Save as Memory" })] })] })] })] }, poem.id));
                }) }))] }));
};
exports.PoemsSection = PoemsSection;
