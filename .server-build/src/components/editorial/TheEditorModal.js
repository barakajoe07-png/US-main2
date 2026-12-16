"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TheEditorModal = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const lucide_react_1 = require("lucide-react");
const editorialMedia_1 = require("../../utils/editorialMedia");
const UserIdentityContext_1 = require("../../context/UserIdentityContext");
const TheEditorModal = ({ isOpen, onClose, memories, onSelectMemory, }) => {
    const { identity, partner, profile } = (0, UserIdentityContext_1.useUserIdentity)();
    const [query, setQuery] = (0, react_1.useState)('');
    const [isSearching, setIsSearching] = (0, react_1.useState)(false);
    const [editorNote, setEditorNote] = (0, react_1.useState)(null);
    const [matchedMemories, setMatchedMemories] = (0, react_1.useState)([]);
    if (!isOpen)
        return null;
    const runAiEditorQuery = async (textQuery) => {
        if (!textQuery.trim())
            return;
        setIsSearching(true);
        setEditorNote(null);
        try {
            const res = await fetch('/api/ai/editor-ask', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    query: textQuery,
                    userRole: identity,
                    memories: memories.map((m) => ({
                        id: m.id,
                        title: m.title,
                        category: m.category,
                        date: m.date,
                        story: m.story,
                        associatedTrack: m.associatedTrack,
                    })),
                }),
            });
            const data = await res.json();
            if (data?.editorNote) {
                const idSet = new Set(Array.isArray(data.matchedIds) ? data.matchedIds : []);
                const matched = memories.filter((m) => idSet.has(m.id));
                setMatchedMemories(matched.length > 0 ? matched : memories.slice(0, 3));
                setEditorNote(`“${data.editorNote}”`);
                setIsSearching(false);
                return;
            }
        }
        catch {
            // Fallback below
        }
        const q = textQuery.toLowerCase();
        let matches = memories.filter((m) => {
            const text = `${m.title} ${m.story} ${m.category} ${m.associatedTrack || ''}`.toLowerCase();
            return q.split(' ').some((word) => word.length > 2 && text.includes(word));
        });
        if (matches.length === 0)
            matches = memories.slice(0, 3);
        setMatchedMemories(matches);
        setEditorNote(`“Pulled ${matches.length} moments for ${identity} around ‘${textQuery}’.”`);
        setIsSearching(false);
    };
    const handleEditorSearch = (e) => {
        e?.preventDefault();
        void runAiEditorQuery(query);
    };
    const handleQuickPrompt = (promptText) => {
        setQuery(promptText);
        void runAiEditorQuery(promptText);
    };
    const quickPrompts = identity === 'Mrs. Slappy'
        ? [
            'Flower bouquet surprise',
            'Arguments won with zero evidence',
            'Quiet Sunday bed peace',
            'Nights laughing too much',
        ]
        : [
            'Delivering surprise flowers',
            'Times I lost the aux cord',
            'Midnight rain & burgers',
            'Quiet Sunday bed peace',
        ];
    return ((0, jsx_runtime_1.jsx)("div", { role: "dialog", "aria-modal": "true", className: "fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6", onClick: onClose, children: (0, jsx_runtime_1.jsxs)("div", { onClick: (e) => e.stopPropagation(), className: "dialog-enter max-w-2xl w-full max-h-[90vh] overflow-y-auto bg-[#FAF7F2] border-2 border-[#141413] shadow-2xl p-6 sm:p-8 space-y-6 text-[#141413]", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between border-b border-[#141413]/25 pb-4", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2.5", children: [(0, jsx_runtime_1.jsx)("div", { className: "w-8 h-8 rounded-full bg-[#141413] text-[#D9F044] flex items-center justify-center", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Sparkles, { size: 14 }) }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsxs)("div", { className: "text-[10px] font-mono uppercase tracking-widest text-[#A84735] font-bold flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)("span", { children: "ARCHIVE INTELLIGENCE" }), (0, jsx_runtime_1.jsxs)("span", { className: `inline-flex items-center gap-1 px-2 py-0.5 text-[9px] font-mono font-bold ${profile.badgeBg}`, children: [identity === 'Mr. Slappy' ? (0, jsx_runtime_1.jsx)(lucide_react_1.Crown, { size: 10 }) : (0, jsx_runtime_1.jsx)(lucide_react_1.Sparkles, { size: 10 }), (0, jsx_runtime_1.jsx)("span", { children: identity })] })] }), (0, jsx_runtime_1.jsx)("h3", { className: "font-display text-2xl font-bold", children: "The Editor" })] })] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: onClose, className: "p-2 border border-[#141413]/20 text-[#827C70] hover:text-[#141413] cursor-pointer", children: (0, jsx_runtime_1.jsx)(lucide_react_1.X, { size: 18 }) })] }), (0, jsx_runtime_1.jsxs)("form", { onSubmit: handleEditorSearch, className: "space-y-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "relative", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Search, { size: 15, className: "absolute left-3.5 top-1/2 -translate-y-1/2 text-[#827C70]" }), (0, jsx_runtime_1.jsx)("input", { type: "text", placeholder: `e.g. ${identity === 'Mrs. Slappy' ? 'Show the birthday flower bouquet surprise' : 'Show times I surprised Mrs. Slappy'}`, value: query, onChange: (e) => setQuery(e.target.value), className: "w-full pl-10 pr-24 py-3 border border-[#141413]/35 bg-white text-sm font-sans focus:outline-none focus:border-[#A84735]" }), (0, jsx_runtime_1.jsx)("button", { type: "submit", disabled: isSearching, className: "absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-[#141413] text-[#D9F044] text-xs font-mono font-bold hover:bg-[#8E3542] hover:text-white pressable cursor-pointer", children: isSearching ? 'Curating...' : 'Search' })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-[#827C70]", children: [(0, jsx_runtime_1.jsx)("span", { children: "Try:" }), quickPrompts.map((qp) => ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => handleQuickPrompt(qp), className: "px-2.5 py-1 bg-[#EFE9DA] border border-[#141413]/20 hover:border-[#141413] text-[#141413] pressable cursor-pointer", children: qp }, qp)))] })] }), editorNote && ((0, jsx_runtime_1.jsx)("div", { className: "p-4 bg-[#EFE9DA] border border-[#141413] text-xs sm:text-sm font-serif italic text-[#141413]", children: editorNote })), matchedMemories.length > 0 && ((0, jsx_runtime_1.jsxs)("div", { className: "space-y-3 pt-2", children: [(0, jsx_runtime_1.jsxs)("div", { className: "text-[10px] font-mono uppercase tracking-widest text-[#827C70]", children: ["MATCHING ARCHIVE MOMENTS (", matchedMemories.length, ")"] }), (0, jsx_runtime_1.jsx)("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: matchedMemories.map((mem) => {
                                const img = (0, editorialMedia_1.resolveEditorialMemoryPhoto)(mem.id, mem.imageUrl);
                                return ((0, jsx_runtime_1.jsxs)("div", { onClick: () => {
                                        onSelectMemory(mem);
                                        onClose();
                                    }, className: "p-3 bg-white border border-[#141413]/30 hover:border-[#141413] pressable cursor-pointer group flex items-center gap-3", children: [(0, jsx_runtime_1.jsx)("div", { className: "w-16 h-16 overflow-hidden bg-neutral-900 border border-[#141413]/20 shrink-0", children: (0, jsx_runtime_1.jsx)("img", { src: img, alt: mem.title, className: "w-full h-full object-cover" }) }), (0, jsx_runtime_1.jsxs)("div", { className: "min-w-0", children: [(0, jsx_runtime_1.jsx)("div", { className: "text-[9px] font-mono text-[#A84735] uppercase font-bold", children: mem.date }), (0, jsx_runtime_1.jsx)("div", { className: "font-display text-sm font-bold truncate text-[#141413] group-hover:text-[#A84735]", children: mem.title }), (0, jsx_runtime_1.jsx)("p", { className: "text-[11px] text-[#33312B] line-clamp-1 font-serif italic", children: mem.story })] })] }, mem.id));
                            }) })] }))] }) }));
};
exports.TheEditorModal = TheEditorModal;
