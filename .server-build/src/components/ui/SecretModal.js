"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SecretModal = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const lucide_react_1 = require("lucide-react");
const SecretModal = ({ isOpen, onClose }) => {
    const [letters, setLetters] = (0, react_1.useState)([
        {
            id: 'let_1',
            title: 'For When The World Feels Too Loud',
            content: "Hey favorite human. If today was draining or chaotic, remember that this little loft — and our corner of the universe — is always safe, warm, and yours. Kick your shoes off, put on your track, and let me handle dinner tonight. You're doing amazing.",
            date: 'October 12, 2025',
            isUnlocked: true,
        },
        {
            id: 'let_2',
            title: 'Our Next Spontaneous Escape (Secret Pact)',
            content: "Bucket list pact: Next summer we rent an electric camper, drive up the Pacific coast with zero itinerary, pack the portable DJ decks, and watch the waves crash under the neon sunset. Ready?",
            date: 'January 01, 2026',
            isUnlocked: true,
        },
        {
            id: 'let_3',
            title: 'Open On Our Next Anniversary',
            content: 'Every single day with you feels like our own private adventure game. Thank you for dancing in grocery store aisles, staying awake till 4 AM to talk about nothing and everything, and choosing me every day.',
            date: 'Locked until October',
            isUnlocked: false,
        },
    ]);
    const [activeLetterId, setActiveLetterId] = (0, react_1.useState)('let_1');
    const [newNote, setNewNote] = (0, react_1.useState)('');
    const [isAddingNote, setIsAddingNote] = (0, react_1.useState)(false);
    const activeLetter = letters.find((l) => l.id === activeLetterId) || letters[0];
    const handleAddPrivateNote = (e) => {
        e.preventDefault();
        if (!newNote.trim())
            return;
        const item = {
            id: `let_${Date.now()}`,
            title: 'Spontaneous Late-Night Note',
            content: newNote,
            date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            isUnlocked: true,
        };
        setLetters((prev) => [item, ...prev]);
        setActiveLetterId(item.id);
        setNewNote('');
        setIsAddingNote(false);
    };
    if (!isOpen)
        return null;
    return ((0, jsx_runtime_1.jsx)("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-4 clay-backdrop", children: (0, jsx_runtime_1.jsxs)("div", { className: "relative w-full max-w-3xl clay-surface-elevated overflow-hidden flex flex-col max-h-[88vh]", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between px-6 py-4 border-b border-slate-700/60 bg-slate-900/40", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-3.5", children: [(0, jsx_runtime_1.jsx)("div", { className: "w-11 h-11 clay-btn-blue flex items-center justify-center text-white shrink-0", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Sparkles, { size: 24 }) }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)("h2", { className: "type-heading", children: "The Secret Sanctuary" }), (0, jsx_runtime_1.jsx)("span", { className: "text-slate-500", "aria-hidden": "true", children: "\u00B7" }), (0, jsx_runtime_1.jsx)("span", { className: "type-kicker text-blue-400", children: "Private & Intimate" })] }), (0, jsx_runtime_1.jsx)("p", { className: "type-meta text-slate-400", children: "Starlit Letters \u00B7 Open-When Notes \u00B7 Future Dreams" })] })] }), (0, jsx_runtime_1.jsx)("button", { onClick: onClose, className: "p-2 clay-btn-neutral text-slate-400 hover:text-white cursor-pointer", children: (0, jsx_runtime_1.jsx)(lucide_react_1.X, { size: 17 }) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-col md:flex-row flex-1 overflow-hidden", children: [(0, jsx_runtime_1.jsxs)("div", { className: "w-full md:w-64 border-b md:border-b-0 md:border-r border-slate-800 p-4 space-y-2.5 overflow-y-auto bg-slate-950/40", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between mb-2", children: [(0, jsx_runtime_1.jsx)("span", { className: "type-kicker text-slate-400", children: "Letters & Pacts" }), (0, jsx_runtime_1.jsx)("button", { onClick: () => setIsAddingNote(!isAddingNote), className: "type-meta text-blue-400 hover:text-blue-300 cursor-pointer font-bold", children: isAddingNote ? 'Cancel' : '+ Write Note' })] }), letters.map((letItem) => {
                                    const isSelected = letItem.id === activeLetterId;
                                    return ((0, jsx_runtime_1.jsxs)("button", { onClick: () => {
                                            if (letItem.isUnlocked) {
                                                setActiveLetterId(letItem.id);
                                                setIsAddingNote(false);
                                            }
                                        }, className: `w-full text-left p-3.5 rounded-xl transition-all cursor-pointer flex items-center justify-between ${isSelected
                                            ? 'clay-btn-blue text-white'
                                            : 'clay-surface text-slate-300 hover:border-slate-600'} ${!letItem.isUnlocked ? 'opacity-50 cursor-not-allowed' : ''}`, children: [(0, jsx_runtime_1.jsxs)("div", { className: "pr-2", children: [(0, jsx_runtime_1.jsx)("div", { className: "type-title truncate", children: letItem.title }), (0, jsx_runtime_1.jsx)("div", { className: "type-meta text-slate-400 mt-0.5", children: letItem.date })] }), letItem.isUnlocked ? ((0, jsx_runtime_1.jsx)(lucide_react_1.Unlock, { size: 14, className: "text-blue-300 shrink-0" })) : ((0, jsx_runtime_1.jsx)(lucide_react_1.Lock, { size: 14, className: "text-slate-500 shrink-0" }))] }, letItem.id));
                                })] }), (0, jsx_runtime_1.jsx)("div", { className: "flex-1 p-6 overflow-y-auto flex flex-col justify-between bg-slate-950/20", children: isAddingNote ? ((0, jsx_runtime_1.jsxs)("form", { onSubmit: handleAddPrivateNote, className: "space-y-4", children: [(0, jsx_runtime_1.jsxs)("h3", { className: "type-title text-white flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Heart, { size: 16, className: "text-rose-400" }), "Leave a Private Note in the Secret Sanctuary"] }), (0, jsx_runtime_1.jsx)("textarea", { required: true, rows: 6, value: newNote, onChange: (e) => setNewNote(e.target.value), placeholder: "Write something intimate, funny, or sweet that only the two of you will see...", className: "w-full clay-well p-4 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 leading-relaxed" }), (0, jsx_runtime_1.jsxs)("button", { type: "submit", className: "px-6 py-3 clay-btn-blue text-xs font-bold flex items-center gap-2 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Send, { size: 14 }), (0, jsx_runtime_1.jsx)("span", { children: "Seal Note in Vault" })] })] })) : ((0, jsx_runtime_1.jsxs)("div", { className: "space-y-4", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between text-xs text-blue-300 border-b border-slate-800 pb-3", children: [(0, jsx_runtime_1.jsx)("span", { className: "type-title text-blue-300", children: activeLetter.title }), (0, jsx_runtime_1.jsx)("span", { className: "type-meta font-mono text-slate-400", children: activeLetter.date })] }), (0, jsx_runtime_1.jsxs)("div", { className: "p-6 clay-surface text-slate-100 text-sm leading-loose whitespace-pre-line font-serif italic", children: ["\"", activeLetter.content, "\""] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2 type-meta text-slate-400 pt-2 font-medium", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Moon, { size: 14, className: "text-blue-400" }), (0, jsx_runtime_1.jsx)("span", { children: "Found on the high mezzanine star-terrace. Kept safe in our universe." })] })] })) })] })] }) }));
};
exports.SecretModal = SecretModal;
