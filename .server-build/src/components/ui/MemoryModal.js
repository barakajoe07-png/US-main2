"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MemoryModal = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const lucide_react_1 = require("lucide-react");
const MemoryModal = ({ isOpen, onClose }) => {
    const [memories, setMemories] = (0, react_1.useState)([]);
    const [isLoading, setIsLoading] = (0, react_1.useState)(true);
    const [isAdding, setIsAdding] = (0, react_1.useState)(false);
    // New memory form state
    const [title, setTitle] = (0, react_1.useState)('');
    const [detail, setDetail] = (0, react_1.useState)('');
    const [category, setCategory] = (0, react_1.useState)('milestone');
    const [photoUrl, setPhotoUrl] = (0, react_1.useState)('');
    const [songTitle, setSongTitle] = (0, react_1.useState)('');
    const [tagInput, setTagInput] = (0, react_1.useState)('');
    const fetchMemories = async () => {
        try {
            setIsLoading(true);
            const res = await fetch('/api/memories');
            const data = await res.json();
            if (Array.isArray(data.memories)) {
                setMemories(data.memories);
            }
        }
        catch (err) {
            console.warn('Failed to load memories:', err);
        }
        finally {
            setIsLoading(false);
        }
    };
    (0, react_1.useEffect)(() => {
        if (isOpen) {
            fetchMemories();
        }
    }, [isOpen]);
    const handleCreateMemory = async (e) => {
        e.preventDefault();
        if (!title.trim() || !detail.trim())
            return;
        try {
            const tags = tagInput
                .split(',')
                .map((t) => t.trim())
                .filter(Boolean);
            const res = await fetch('/api/memories', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title,
                    detail,
                    category,
                    photoUrl: photoUrl || 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=800&q=80',
                    songTitle: songTitle || 'Shared Frequency',
                    tags,
                }),
            });
            const data = await res.json();
            if (data.memory) {
                setMemories((prev) => [data.memory, ...prev]);
                setIsAdding(false);
                setTitle('');
                setDetail('');
                setPhotoUrl('');
                setSongTitle('');
                setTagInput('');
            }
        }
        catch (err) {
            console.error('Failed to create memory:', err);
        }
    };
    const handleDeleteMemory = async (id) => {
        try {
            await fetch(`/api/memories/${id}`, { method: 'DELETE' });
            setMemories((prev) => prev.filter((m) => m.id !== id));
        }
        catch (err) {
            console.error('Failed to delete memory:', err);
        }
    };
    if (!isOpen)
        return null;
    return ((0, jsx_runtime_1.jsx)("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-4 clay-backdrop", children: (0, jsx_runtime_1.jsxs)("div", { className: "relative w-full max-w-3xl clay-surface-elevated overflow-hidden flex flex-col max-h-[88vh]", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between px-6 py-4 border-b border-slate-700/60 bg-slate-900/40", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-3.5", children: [(0, jsx_runtime_1.jsx)("div", { className: "w-11 h-11 clay-btn-red flex items-center justify-center text-white shrink-0", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Camera, { size: 24 }) }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)("h2", { className: "type-heading", children: "Memory Universe" }), (0, jsx_runtime_1.jsx)("span", { className: "text-slate-500", "aria-hidden": "true", children: "\u00B7" }), (0, jsx_runtime_1.jsx)("span", { className: "type-kicker text-rose-400", children: "Our Shared Story" })] }), (0, jsx_runtime_1.jsx)("p", { className: "type-meta text-slate-400", children: "Milestones \u00B7 Inside Jokes \u00B7 Spontaneous Adventures" })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsxs)("button", { onClick: () => setIsAdding(!isAdding), className: "flex items-center gap-1.5 px-4 py-2 text-xs font-bold clay-btn-red cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Plus, { size: 15 }), (0, jsx_runtime_1.jsx)("span", { children: isAdding ? 'Cancel' : 'Add Memory' })] }), (0, jsx_runtime_1.jsx)("button", { onClick: onClose, className: "p-2 clay-btn-neutral text-slate-400 hover:text-white cursor-pointer", children: (0, jsx_runtime_1.jsx)(lucide_react_1.X, { size: 17 }) })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "p-6 overflow-y-auto space-y-5", children: [isAdding && ((0, jsx_runtime_1.jsxs)("form", { onSubmit: handleCreateMemory, className: "p-5 rounded-2xl clay-surface space-y-4 mb-4 border border-rose-500/30", children: [(0, jsx_runtime_1.jsxs)("h3", { className: "type-title text-white flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Plus, { size: 16, className: "text-rose-400" }), "Add a New Memory to the 3D Loft"] }), (0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3.5", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "type-kicker text-slate-300 block mb-1", children: "Memory Title" }), (0, jsx_runtime_1.jsx)("input", { type: "text", required: true, value: title, onChange: (e) => setTitle(e.target.value), placeholder: "e.g. 3 AM Waffle House Escape", className: "w-full clay-well px-3.5 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-rose-500" })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "type-kicker text-slate-300 block mb-1", children: "Category" }), (0, jsx_runtime_1.jsxs)("select", { value: category, onChange: (e) => setCategory(e.target.value), className: "w-full clay-well px-3.5 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-rose-500", children: [(0, jsx_runtime_1.jsx)("option", { value: "milestone", children: "Relationship Milestone" }), (0, jsx_runtime_1.jsx)("option", { value: "inside_joke", children: "Inside Joke" }), (0, jsx_runtime_1.jsx)("option", { value: "activity", children: "Spontaneous Adventure" }), (0, jsx_runtime_1.jsx)("option", { value: "song", children: "Music Memory" })] })] })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "type-kicker text-slate-300 block mb-1", children: "What happened?" }), (0, jsx_runtime_1.jsx)("textarea", { required: true, rows: 3, value: detail, onChange: (e) => setDetail(e.target.value), placeholder: "Tell the funny, sweet, or chaotic story behind this moment...", className: "w-full clay-well px-3.5 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-rose-500 leading-relaxed" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-3.5", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "type-kicker text-slate-300 block mb-1", children: "Photo URL (Optional)" }), (0, jsx_runtime_1.jsx)("input", { type: "url", value: photoUrl, onChange: (e) => setPhotoUrl(e.target.value), placeholder: "https://...", className: "w-full clay-well px-3.5 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-rose-500" })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "type-kicker text-slate-300 block mb-1", children: "Associated Song" }), (0, jsx_runtime_1.jsx)("input", { type: "text", value: songTitle, onChange: (e) => setSongTitle(e.target.value), placeholder: "e.g. Electric Feel", className: "w-full clay-well px-3.5 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-rose-500" })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "type-kicker text-slate-300 block mb-1", children: "Tags (comma-separated)" }), (0, jsx_runtime_1.jsx)("input", { type: "text", value: tagInput, onChange: (e) => setTagInput(e.target.value), placeholder: "roadtrip, laugh, rave", className: "w-full clay-well px-3.5 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-rose-500" })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex justify-end gap-2.5 pt-2", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setIsAdding(false), className: "px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white cursor-pointer", children: "Cancel" }), (0, jsx_runtime_1.jsx)("button", { type: "submit", className: "px-5 py-2 text-xs font-bold clay-btn-red cursor-pointer", children: "Save to World" })] })] })), isLoading ? ((0, jsx_runtime_1.jsx)("div", { className: "py-12 text-center text-slate-400 text-xs", children: "Loading our little universe memories..." })) : memories.length === 0 ? ((0, jsx_runtime_1.jsx)("div", { className: "py-12 text-center text-slate-500 text-xs", children: "No memories logged yet. Add your first memory above!" })) : ((0, jsx_runtime_1.jsx)("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: memories.map((mem) => ((0, jsx_runtime_1.jsxs)("div", { className: "clay-surface overflow-hidden flex flex-col justify-between hover:border-slate-600/80 transition-all", children: [mem.photoUrl && ((0, jsx_runtime_1.jsxs)("div", { className: "h-44 w-full overflow-hidden relative", children: [(0, jsx_runtime_1.jsx)("img", { src: mem.photoUrl, alt: mem.title, className: "w-full h-full object-cover", loading: "lazy" }), (0, jsx_runtime_1.jsx)("div", { className: "absolute top-3 left-3 bg-slate-950/80 backdrop-blur-sm px-2.5 py-1 rounded-lg type-kicker text-rose-300 border border-white/10", children: mem.category.replace('_', ' ') })] })), (0, jsx_runtime_1.jsxs)("div", { className: "p-4 flex-1 flex flex-col justify-between", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between gap-2 mb-2", children: [(0, jsx_runtime_1.jsx)("h4", { className: "type-title text-white", children: mem.title }), (0, jsx_runtime_1.jsx)("button", { onClick: () => handleDeleteMemory(mem.id), className: "text-slate-500 hover:text-rose-400 transition-colors p-1 cursor-pointer", title: "Delete memory", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Trash2, { size: 13 }) })] }), (0, jsx_runtime_1.jsx)("p", { className: "type-body text-slate-300 leading-relaxed mb-3", children: mem.detail })] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-2 pt-2 border-t border-slate-800 type-meta text-slate-400", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between", children: [(0, jsx_runtime_1.jsxs)("span", { className: "flex items-center gap-1.5", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Calendar, { size: 12, className: "text-slate-500" }), (0, jsx_runtime_1.jsx)("span", { children: mem.date })] }), mem.songTitle && ((0, jsx_runtime_1.jsxs)("span", { className: "flex items-center gap-1 text-amber-400 font-medium", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Music, { size: 12 }), (0, jsx_runtime_1.jsx)("span", { children: mem.songTitle })] }))] }), mem.tags && mem.tags.length > 0 && ((0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-1.5 flex-wrap text-[10px] text-slate-400", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Tag, { size: 11, className: "text-slate-500" }), mem.tags.map((t, idx) => ((0, jsx_runtime_1.jsxs)("span", { className: "font-mono", children: ["#", t, idx < mem.tags.length - 1 && (0, jsx_runtime_1.jsx)("span", { className: "text-slate-600 ml-1", children: "\u00B7" })] }, idx)))] }))] })] })] }, mem.id))) }))] })] }) }));
};
exports.MemoryModal = MemoryModal;
