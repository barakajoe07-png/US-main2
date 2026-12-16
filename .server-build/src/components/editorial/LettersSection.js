"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LettersSection = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const lucide_react_1 = require("lucide-react");
const canvas_confetti_1 = __importDefault(require("canvas-confetti"));
const openWhenLetters_1 = require("../../utils/openWhenLetters");
const UserIdentityContext_1 = require("../../context/UserIdentityContext");
const LettersSection = ({ onPlayTrack }) => {
    const { identity, partner, profile } = (0, UserIdentityContext_1.useUserIdentity)();
    // Letters state (local storage backed)
    const [letters, setLetters] = (0, react_1.useState)(() => {
        try {
            const stored = localStorage.getItem(openWhenLetters_1.OPEN_WHEN_STORAGE_KEY);
            if (stored)
                return JSON.parse(stored);
        }
        catch { }
        return openWhenLetters_1.INITIAL_OPEN_WHEN_LETTERS;
    });
    // Time capsules state
    const [capsules, setCapsules] = (0, react_1.useState)(() => {
        try {
            const stored = localStorage.getItem(openWhenLetters_1.TIME_CAPSULE_STORAGE_KEY);
            if (stored)
                return JSON.parse(stored);
        }
        catch { }
        return openWhenLetters_1.INITIAL_TIME_CAPSULES;
    });
    // Active opened letter modal + 3D cracking wax seal transition
    const [readingLetter, setReadingLetter] = (0, react_1.useState)(null);
    const [crackingLetterId, setCrackingLetterId] = (0, react_1.useState)(null);
    // New letter modal state
    const [isAddLetterOpen, setIsAddLetterOpen] = (0, react_1.useState)(false);
    const [newTrigger, setNewTrigger] = (0, react_1.useState)('');
    const [newContent, setNewContent] = (0, react_1.useState)('');
    const [newPrescription, setNewPrescription] = (0, react_1.useState)('');
    const [newAuthor, setNewAuthor] = (0, react_1.useState)(identity);
    const [newSealColor, setNewSealColor] = (0, react_1.useState)('#7D3C46');
    const [isDraftingWithAI, setIsDraftingWithAI] = (0, react_1.useState)(false);
    // New capsule modal state
    const [isAddCapsuleOpen, setIsAddCapsuleOpen] = (0, react_1.useState)(false);
    const [newCapsuleTitle, setNewCapsuleTitle] = (0, react_1.useState)('');
    const [newCapsulePrediction, setNewCapsulePrediction] = (0, react_1.useState)('');
    const [newCapsuleSecret, setNewCapsuleSecret] = (0, react_1.useState)('');
    const [newCapsuleDate, setNewCapsuleDate] = (0, react_1.useState)('2028-12-31');
    // Countdown timer ticker
    const [now, setNow] = (0, react_1.useState)(Date.now());
    (0, react_1.useEffect)(() => {
        const timer = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(timer);
    }, []);
    const persistLetters = (updated) => {
        setLetters(updated);
        try {
            localStorage.setItem(openWhenLetters_1.OPEN_WHEN_STORAGE_KEY, JSON.stringify(updated));
        }
        catch { }
    };
    const persistCapsules = (updated) => {
        setCapsules(updated);
        try {
            localStorage.setItem(openWhenLetters_1.TIME_CAPSULE_STORAGE_KEY, JSON.stringify(updated));
        }
        catch { }
    };
    const handleOpenLetter = (letter) => {
        setCrackingLetterId(letter.id);
        setTimeout(() => {
            setCrackingLetterId(null);
            if (!letter.isOpened) {
                const updated = letters.map((l) => l.id === letter.id
                    ? {
                        ...l,
                        isOpened: true,
                        openedAt: new Date().toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                        }),
                    }
                    : l);
                persistLetters(updated);
                (0, canvas_confetti_1.default)({
                    particleCount: 35,
                    spread: 50,
                    colors: [letter.sealColor, '#1F1B18', '#FAF7F2'],
                });
            }
            setReadingLetter(letter);
        }, 440);
    };
    const handleCreateLetter = (e) => {
        e.preventDefault();
        if (!newTrigger.trim() || !newContent.trim())
            return;
        const newL = {
            id: `ow_${Date.now()}`,
            trigger: newTrigger.trim(),
            mood: 'late_night',
            sealColor: newSealColor,
            sealLabel: 'BREAK WAX SEAL',
            isOpened: false,
            author: newAuthor,
            content: newContent.trim(),
            prescription: newPrescription.trim() || 'Prescription: Take a breath, smile, and text me immediately.',
            songTrackId: 'bed_peace_vibe',
        };
        persistLetters([newL, ...letters]);
        setIsAddLetterOpen(false);
        setNewTrigger('');
        setNewContent('');
        setNewPrescription('');
    };
    const handleCreateCapsule = (e) => {
        e.preventDefault();
        if (!newCapsuleTitle.trim() || !newCapsuleSecret.trim())
            return;
        const newCap = {
            id: `cap_${Date.now()}`,
            title: newCapsuleTitle.trim(),
            author: 'Mr. & Mrs. Slappy',
            targetUnlockDate: new Date(newCapsuleDate).toISOString(),
            isLocked: true,
            prediction: newCapsulePrediction.trim() || 'Predicting we are even happier and still arguing about the aux cord.',
            secretMessage: newCapsuleSecret.trim(),
        };
        persistCapsules([newCap, ...capsules]);
        setIsAddCapsuleOpen(false);
        setNewCapsuleTitle('');
        setNewCapsulePrediction('');
        setNewCapsuleSecret('');
    };
    return ((0, jsx_runtime_1.jsx)("div", { className: "min-h-screen w-full max-w-full overflow-x-hidden bg-[#F3EFE6] text-[#141413] py-6 sm:py-10", children: (0, jsx_runtime_1.jsxs)("div", { className: "max-w-7xl mx-auto px-3 sm:px-6 lg:px-10 space-y-12", children: [(0, jsx_runtime_1.jsxs)("div", { className: "border-b-2 border-[#141413] pb-6 flex flex-col md:flex-row md:items-end justify-between gap-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "space-y-2", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center gap-3", children: [(0, jsx_runtime_1.jsx)("span", { className: "text-[10px] font-mono tracking-widest uppercase px-2.5 py-0.5 rounded-full bg-[#141413] text-[#D9F044] font-bold", children: "VOLUME 04 // THE LETTERS" }), (0, jsx_runtime_1.jsx)("span", { className: "text-[10px] font-mono text-[#A84735] tracking-widest uppercase font-bold", children: "FOR YOUR EYES ONLY" })] }), (0, jsx_runtime_1.jsx)("h1", { className: "font-display text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-[#141413] leading-[0.92]", children: "The Letters & Capsules" }), (0, jsx_runtime_1.jsx)("p", { className: "text-sm text-[#33312B] max-w-xl leading-relaxed font-serif italic", children: "Sealed notes for rainy days, birthdays, and years ahead." })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center gap-3", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setIsAddLetterOpen(true), className: "px-4 py-2.5 bg-[#141413] hover:bg-[#33312B] text-white text-xs font-mono font-bold flex items-center gap-1.5 pressable cursor-pointer border border-[#141413]", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Plus, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: "Seal Letter" })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setIsAddCapsuleOpen(true), className: "px-4 py-2.5 bg-[#8E3542] hover:bg-[#6c2832] text-white text-xs font-mono font-bold flex items-center gap-1.5 pressable cursor-pointer border border-[#141413]", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Clock, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: "Lock Capsule" })] })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-6", children: [(0, jsx_runtime_1.jsx)("div", { className: "flex items-center justify-between", children: (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsxs)("div", { className: "text-[10px] font-mono uppercase tracking-widest text-[#7D3C46] font-semibold", children: ["THE SEALED ENVELOPES (", letters.length, ")"] }), (0, jsx_runtime_1.jsx)("h2", { className: "font-display text-2xl font-bold", children: "Open When Collection" })] }) }), (0, jsx_runtime_1.jsx)("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7", children: letters.map((letter, idx) => {
                                const rotation = (idx % 2 === 0 ? -1 : 1) * ((idx % 3) * 0.8 + 0.4);
                                const isCracking = crackingLetterId === letter.id;
                                return ((0, jsx_runtime_1.jsxs)("div", { onClick: () => handleOpenLetter(letter), className: "relative border-2 border-[#141413] bg-[#EFE6D5] transition-[transform,box-shadow] duration-300 ease-out cursor-pointer group shadow-[0_14px_30px_-14px_rgba(23,23,20,0.45)] flex flex-col justify-between overflow-hidden", style: {
                                        transform: isCracking ? 'scale(1.03) rotate(0deg)' : `rotate(${rotation}deg)`,
                                        perspective: '900px',
                                    }, children: [(0, jsx_runtime_1.jsx)("div", { className: "h-2 w-full airmail-stripes border-b border-[#171714]" }), (0, jsx_runtime_1.jsxs)("div", { className: "p-6 space-y-6 relative flex-1 flex flex-col justify-between", children: [(0, jsx_runtime_1.jsx)("div", { className: "absolute top-0 left-0 right-0 h-20 pointer-events-none border-b border-[#171714]/40 origin-top transition-transform duration-500 ease-out", style: {
                                                        clipPath: 'polygon(0 0, 50% 100%, 100% 0)',
                                                        backgroundColor: letter.isOpened ? '#E2D6C0' : '#E7DEC9',
                                                        transform: isCracking || letter.isOpened ? 'rotateX(-165deg)' : 'rotateX(0deg)',
                                                    } }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between text-xs font-mono relative z-10", children: [(0, jsx_runtime_1.jsx)("div", { className: "flex items-center gap-1.5 text-[9px] uppercase tracking-wider text-[#5C534D] font-bold", children: (0, jsx_runtime_1.jsx)("span", { children: letter.isOpened ? 'UNSEALED' : 'SEALED AIRMAIL' }) }), (0, jsx_runtime_1.jsx)("div", { className: "flex flex-col items-end", children: (0, jsx_runtime_1.jsxs)("div", { className: "w-11 h-11 rounded-full border border-dashed border-[#8E3542]/70 flex flex-col items-center justify-center text-[7px] font-mono text-[#8E3542] font-bold -rotate-12 mix-blend-multiply", children: [(0, jsx_runtime_1.jsx)("span", { children: "NAIROBI" }), (0, jsx_runtime_1.jsx)("span", { className: "border-t border-[#8E3542]/50 w-7 text-center", children: "AIR" })] }) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "py-3 flex flex-col items-center justify-center text-center space-y-3 relative z-10", children: [(0, jsx_runtime_1.jsxs)("div", { className: `w-16 h-16 rounded-full flex items-center justify-center text-white shadow-xl transition-[transform,opacity] duration-300 ease-out border-2 border-white/50 relative ${isCracking
                                                                ? 'scale-125 opacity-25 rotate-12 ring-4 ring-[#D94C36]'
                                                                : 'group-hover:scale-110'}`, style: { backgroundColor: letter.sealColor }, children: [(0, jsx_runtime_1.jsx)("div", { className: "absolute inset-1.5 rounded-full border border-white/30 pointer-events-none" }), isCracking && ((0, jsx_runtime_1.jsxs)("div", { className: "absolute inset-0 flex items-center justify-center", children: [(0, jsx_runtime_1.jsx)("div", { className: "w-full h-[2px] bg-[#FAF7F2] rotate-45" }), (0, jsx_runtime_1.jsx)("div", { className: "w-full h-[2px] bg-[#FAF7F2] -rotate-45 absolute" })] })), letter.isOpened ? (0, jsx_runtime_1.jsx)(lucide_react_1.Unlock, { size: 22 }) : (0, jsx_runtime_1.jsx)(lucide_react_1.Mail, { size: 22 })] }), (0, jsx_runtime_1.jsxs)("h3", { className: "font-display text-xl font-bold text-[#171714] group-hover:text-[#8E3542] transition-colors max-w-xs leading-snug", children: ["\u201C", letter.trigger, "\u201D"] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "pt-3 border-t border-dashed border-[#171714]/30 flex items-center justify-between text-xs font-mono text-[#5C534D] relative z-10", children: [(0, jsx_runtime_1.jsxs)("span", { className: "text-[10px] font-bold", children: ["BY ", letter.author.toUpperCase()] }), (0, jsx_runtime_1.jsx)("span", { className: "font-bold text-[#171714] group-hover:text-[#8E3542] flex items-center gap-1", children: letter.isOpened ? 'READ ↗' : 'UNSEAL ↗' })] })] }), (0, jsx_runtime_1.jsx)("div", { className: "h-2 w-full airmail-stripes border-t border-[#171714]" })] }, letter.id));
                            }) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-6 pt-4 border-t border-[#E3D9D0]", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("div", { className: "text-[10px] font-mono uppercase tracking-widest text-[#7D3C46] font-semibold", children: "TIME CAPSULE VAULT" }), (0, jsx_runtime_1.jsx)("h2", { className: "font-display text-2xl font-bold", children: "Locked Until the Future" })] }), (0, jsx_runtime_1.jsx)("span", { className: "text-xs font-mono text-[#8A8078]", children: "TIME LOCKED" })] }), (0, jsx_runtime_1.jsx)("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-6", children: capsules.map((capsule) => {
                                const targetTime = new Date(capsule.targetUnlockDate).getTime();
                                const diffMs = Math.max(0, targetTime - now);
                                const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
                                const hours = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
                                const minutes = Math.floor((diffMs / (1000 * 60)) % 60);
                                const seconds = Math.floor((diffMs / 1000) % 60);
                                return ((0, jsx_runtime_1.jsxs)("div", { className: "p-6 sm:p-8 bg-[#141413] text-[#F3EFE6] border-2 border-[#141413] shadow-xl space-y-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between text-xs font-mono", children: [(0, jsx_runtime_1.jsxs)("span", { className: "flex items-center gap-1.5 text-[#D9F944]", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Lock, { size: 12 }), (0, jsx_runtime_1.jsx)("span", { children: "VAULT STATUS: SECURELY LOCKED" })] }), (0, jsx_runtime_1.jsxs)("span", { className: "text-white/50", children: ["TARGET: ", new Date(capsule.targetUnlockDate).toLocaleDateString()] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-2", children: [(0, jsx_runtime_1.jsx)("h3", { className: "font-display text-2xl font-bold text-white", children: capsule.title }), (0, jsx_runtime_1.jsxs)("p", { className: "text-xs text-white/70 italic font-serif", children: ["\u201C", capsule.prediction, "\u201D"] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-4 gap-2 text-center font-mono", children: [(0, jsx_runtime_1.jsxs)("div", { className: "p-2 rounded bg-white/10", children: [(0, jsx_runtime_1.jsx)("div", { className: "text-2xl sm:text-3xl font-bold text-[#D9F944]", children: days }), (0, jsx_runtime_1.jsx)("div", { className: "text-[9px] text-white/60", children: "DAYS" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "p-2 rounded bg-white/10", children: [(0, jsx_runtime_1.jsx)("div", { className: "text-2xl sm:text-3xl font-bold text-white", children: hours }), (0, jsx_runtime_1.jsx)("div", { className: "text-[9px] text-white/60", children: "HOURS" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "p-2 rounded bg-white/10", children: [(0, jsx_runtime_1.jsx)("div", { className: "text-2xl sm:text-3xl font-bold text-white", children: minutes }), (0, jsx_runtime_1.jsx)("div", { className: "text-[9px] text-white/60", children: "MINS" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "p-2 rounded bg-white/10", children: [(0, jsx_runtime_1.jsx)("div", { className: "text-2xl sm:text-3xl font-bold text-white", children: seconds }), (0, jsx_runtime_1.jsx)("div", { className: "text-[9px] text-white/60", children: "SECS" })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "text-[11px] font-mono text-white/50 border-t border-white/10 pt-3 flex justify-between", children: [(0, jsx_runtime_1.jsxs)("span", { children: ["SEALED BY ", capsule.author.toUpperCase()] }), (0, jsx_runtime_1.jsx)("span", { children: "CANNOT BE OPENED EARLY" })] })] }, capsule.id));
                            }) })] }), readingLetter && ((0, jsx_runtime_1.jsx)("div", { role: "dialog", "aria-modal": "true", className: "fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6", onClick: () => setReadingLetter(null), children: (0, jsx_runtime_1.jsxs)("div", { onClick: (e) => e.stopPropagation(), className: "dialog-enter max-w-xl w-full max-h-[90vh] overflow-y-auto lined-stationery border-2 border-[#141413] shadow-[0_30px_80px_rgba(0,0,0,0.65)] pl-14 pr-6 sm:pr-10 py-8 space-y-6 text-[#141413] relative", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setReadingLetter(null), className: "sticky float-right top-0 p-2 bg-[#171714] text-white hover:bg-[#D94C36] transition-colors cursor-pointer", "aria-label": "Close letter", children: (0, jsx_runtime_1.jsx)(lucide_react_1.X, { size: 16 }) }), (0, jsx_runtime_1.jsxs)("div", { className: "border-b-2 border-[#171714]/30 pb-4 space-y-1", children: [(0, jsx_runtime_1.jsxs)("div", { className: "text-[10px] font-mono uppercase tracking-widest text-[#8E3542] font-bold", children: ["SANCTUARY STATIONERY \u00B7 ", readingLetter.openedAt || 'UNSEALED'] }), (0, jsx_runtime_1.jsx)("h3", { className: "font-display text-2xl sm:text-3xl font-bold", children: readingLetter.trigger }), (0, jsx_runtime_1.jsxs)("div", { className: "font-handwriting text-lg text-[#D94C36] -rotate-2 inline-block", children: ["\u21B3 Keep forever \u2014 ", readingLetter.author] })] }), (0, jsx_runtime_1.jsx)("div", { className: "font-serif text-base sm:text-lg leading-[28px] text-[#171714] space-y-4", children: (0, jsx_runtime_1.jsx)("p", { children: readingLetter.content }) }), (0, jsx_runtime_1.jsxs)("div", { className: "p-4 bg-[#FAF7F2]/90 border border-[#171714] text-xs font-mono text-[#5C534D] space-y-1", children: [(0, jsx_runtime_1.jsx)("div", { className: "font-bold text-[#8E3542] uppercase text-[10px]", children: "PRESCRIPTION FOR THIS MOMENT" }), (0, jsx_runtime_1.jsx)("p", { className: "font-sans text-sm text-[#171714]", children: readingLetter.prescription })] }), readingLetter.songTrackId && ((0, jsx_runtime_1.jsxs)("div", { className: "pt-2 flex items-center justify-between border-t border-[#171714]/25 text-xs font-mono", children: [(0, jsx_runtime_1.jsx)("span", { className: "text-[#5C534D]", children: "RECOMMENDED TRACK" }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => {
                                            onPlayTrack(readingLetter.songTrackId);
                                            setReadingLetter(null);
                                        }, className: "px-3.5 py-1.5 bg-[#171714] text-[#D9F044] hover:bg-[#8E3542] hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer font-bold", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Disc3, { size: 12, className: "animate-spin" }), (0, jsx_runtime_1.jsx)("span", { children: "PLAY TRACK" })] })] }))] }) })), isAddLetterOpen && ((0, jsx_runtime_1.jsx)("div", { role: "dialog", "aria-modal": "true", className: "fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4", onClick: () => setIsAddLetterOpen(false), children: (0, jsx_runtime_1.jsxs)("div", { onClick: (e) => e.stopPropagation(), className: "max-w-md w-full bg-[#FAF7F2] border-2 border-[#141413] shadow-2xl p-6 sm:p-8 space-y-6 text-[#141413] dialog-enter", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between border-b border-[#141413]/25 pb-4", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("div", { className: "text-[10px] font-mono uppercase tracking-widest text-[#A84735] font-bold", children: "NEW PRIVATE CORRESPONDENCE" }), (0, jsx_runtime_1.jsx)("h3", { className: "font-display text-2xl font-bold", children: "Seal an Open When Letter" })] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setIsAddLetterOpen(false), className: "p-2 border border-[#141413]/20 text-[#827C70] hover:text-[#141413] cursor-pointer", children: (0, jsx_runtime_1.jsx)(lucide_react_1.X, { size: 18 }) })] }), (0, jsx_runtime_1.jsxs)("form", { onSubmit: handleCreateLetter, className: "space-y-4 text-xs font-mono", children: [(0, jsx_runtime_1.jsxs)("div", { className: "space-y-1", children: [(0, jsx_runtime_1.jsx)("label", { className: "text-[#827C70] uppercase text-[10px] font-bold", children: "Open When..." }), (0, jsx_runtime_1.jsx)("input", { type: "text", required: true, placeholder: "e.g. Open when you\u2019re craving dessert at midnight", value: newTrigger, onChange: (e) => setNewTrigger(e.target.value), className: "w-full px-3 py-2 border border-[#141413]/35 bg-white text-xs focus:outline-none focus:border-[#A84735]" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-1", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between", children: [(0, jsx_runtime_1.jsx)("label", { className: "text-[#827C70] uppercase text-[10px] font-bold", children: "Your Secret Message" }), (0, jsx_runtime_1.jsxs)("button", { type: "button", disabled: isDraftingWithAI, onClick: async () => {
                                                            setIsDraftingWithAI(true);
                                                            try {
                                                                const r = await fetch('/api/ai/draft-letter', {
                                                                    method: 'POST',
                                                                    headers: { 'Content-Type': 'application/json' },
                                                                    body: JSON.stringify({
                                                                        trigger: newTrigger || 'Open when you miss me',
                                                                        authorRole: newAuthor === 'From Us to Us' ? identity : newAuthor,
                                                                        recipientRole: partner,
                                                                    }),
                                                                });
                                                                const data = await r.json();
                                                                if (data?.content)
                                                                    setNewContent(data.content);
                                                                if (data?.prescription && !newPrescription)
                                                                    setNewPrescription(data.prescription);
                                                            }
                                                            catch { }
                                                            setIsDraftingWithAI(false);
                                                        }, className: "flex items-center gap-1 px-2.5 py-1 bg-[#D9F044] text-[#141413] border border-[#141413] text-[10px] font-mono font-bold hover:bg-white pressable cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Sparkles, { size: 10 }), (0, jsx_runtime_1.jsx)("span", { children: isDraftingWithAI ? 'WRITING...' : 'AI MUSE' })] })] }), (0, jsx_runtime_1.jsx)("textarea", { rows: 4, required: true, placeholder: "Write with all your heart, jokes, or reassurance...", value: newContent, onChange: (e) => setNewContent(e.target.value), className: "w-full px-3 py-2 border border-[#141413]/35 bg-white text-xs focus:outline-none focus:border-[#A84735]" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-1", children: [(0, jsx_runtime_1.jsx)("label", { className: "text-[#827C70] uppercase text-[10px] font-bold", children: "Prescription Action" }), (0, jsx_runtime_1.jsx)("input", { type: "text", placeholder: "e.g. Turn off lights, play track, make hot tea", value: newPrescription, onChange: (e) => setNewPrescription(e.target.value), className: "w-full px-3 py-2 border border-[#141413]/35 bg-white text-xs focus:outline-none focus:border-[#A84735]" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-2 gap-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "space-y-1", children: [(0, jsx_runtime_1.jsx)("label", { className: "text-[#827C70] uppercase text-[10px] font-bold", children: "Author" }), (0, jsx_runtime_1.jsxs)("select", { value: newAuthor, onChange: (e) => setNewAuthor(e.target.value), className: "w-full px-3 py-2 border border-[#141413]/35 bg-white text-xs focus:outline-none", children: [(0, jsx_runtime_1.jsx)("option", { value: "From Us to Us", children: "From Us to Us" }), (0, jsx_runtime_1.jsx)("option", { value: "Mr. Slappy", children: "Mr. Slappy" }), (0, jsx_runtime_1.jsx)("option", { value: "Mrs. Slappy", children: "Mrs. Slappy" })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-1", children: [(0, jsx_runtime_1.jsx)("label", { className: "text-[#827C70] uppercase text-[10px] font-bold", children: "Wax Color" }), (0, jsx_runtime_1.jsx)("div", { className: "flex items-center gap-2 pt-1", children: ['#7D3C46', '#D9F944', '#958BB6', '#E07A5F', '#26201C'].map((col) => ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setNewSealColor(col), className: `w-6 h-6 rounded-full border-2 transition-transform cursor-pointer ${newSealColor === col ? 'scale-125 border-[#141413]' : 'border-white'}`, style: { backgroundColor: col } }, col))) })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "pt-4 flex items-center justify-end gap-3 border-t border-[#141413]/25", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setIsAddLetterOpen(false), className: "px-4 py-2 border border-[#141413]/30 hover:bg-white text-xs font-mono font-bold cursor-pointer pressable", children: "Cancel" }), (0, jsx_runtime_1.jsx)("button", { type: "submit", className: "px-5 py-2 bg-[#141413] hover:bg-[#8E3542] text-white text-xs font-mono font-bold pressable cursor-pointer", children: "Seal Wax Stamp" })] })] })] }) })), isAddCapsuleOpen && ((0, jsx_runtime_1.jsx)("div", { role: "dialog", "aria-modal": "true", className: "fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4", onClick: () => setIsAddCapsuleOpen(false), children: (0, jsx_runtime_1.jsxs)("div", { onClick: (e) => e.stopPropagation(), className: "max-w-md w-full bg-[#FAF7F2] border-2 border-[#141413] shadow-2xl p-6 sm:p-8 space-y-6 text-[#141413] dialog-enter", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between border-b border-[#141413]/25 pb-4", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("div", { className: "text-[10px] font-mono uppercase tracking-widest text-[#A84735] font-bold", children: "TIME CAPSULE PROTOCOL" }), (0, jsx_runtime_1.jsx)("h3", { className: "font-display text-2xl font-bold", children: "Lock a Time Capsule" })] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setIsAddCapsuleOpen(false), className: "p-2 border border-[#141413]/20 text-[#827C70] hover:text-[#141413] cursor-pointer", children: (0, jsx_runtime_1.jsx)(lucide_react_1.X, { size: 18 }) })] }), (0, jsx_runtime_1.jsxs)("form", { onSubmit: handleCreateCapsule, className: "space-y-4 text-xs font-mono", children: [(0, jsx_runtime_1.jsxs)("div", { className: "space-y-1", children: [(0, jsx_runtime_1.jsx)("label", { className: "text-[#827C70] uppercase text-[10px] font-bold", children: "Capsule Title" }), (0, jsx_runtime_1.jsx)("input", { type: "text", required: true, placeholder: "e.g. Letter to Us on Our 10th Anniversary", value: newCapsuleTitle, onChange: (e) => setNewCapsuleTitle(e.target.value), className: "w-full px-3 py-2 border border-[#141413]/35 bg-white text-xs focus:outline-none focus:border-[#A84735]" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-1", children: [(0, jsx_runtime_1.jsx)("label", { className: "text-[#827C70] uppercase text-[10px] font-bold", children: "Target Unlock Date" }), (0, jsx_runtime_1.jsx)("input", { type: "date", required: true, value: newCapsuleDate, onChange: (e) => setNewCapsuleDate(e.target.value), className: "w-full px-3 py-2 border border-[#141413]/35 bg-white text-xs focus:outline-none focus:border-[#A84735]" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-1", children: [(0, jsx_runtime_1.jsx)("label", { className: "text-[#827C70] uppercase text-[10px] font-bold", children: "Public Teaser / Prediction" }), (0, jsx_runtime_1.jsx)("input", { type: "text", placeholder: "e.g. Predicting we have a camper van in Italy", value: newCapsulePrediction, onChange: (e) => setNewCapsulePrediction(e.target.value), className: "w-full px-3 py-2 border border-[#141413]/35 bg-white text-xs focus:outline-none focus:border-[#A84735]" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-1", children: [(0, jsx_runtime_1.jsx)("label", { className: "text-[#827C70] uppercase text-[10px] font-bold", children: "Secret Message (Locked Until Date)" }), (0, jsx_runtime_1.jsx)("textarea", { rows: 4, required: true, placeholder: "Write message to your future selves...", value: newCapsuleSecret, onChange: (e) => setNewCapsuleSecret(e.target.value), className: "w-full px-3 py-2 border border-[#141413]/35 bg-white text-xs focus:outline-none focus:border-[#A84735]" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "pt-4 flex items-center justify-end gap-3 border-t border-[#141413]/25", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setIsAddCapsuleOpen(false), className: "px-4 py-2 border border-[#141413]/30 hover:bg-white text-xs font-mono font-bold cursor-pointer pressable", children: "Cancel" }), (0, jsx_runtime_1.jsx)("button", { type: "submit", className: "px-5 py-2 bg-[#8E3542] hover:bg-[#6c2832] text-white text-xs font-mono font-bold pressable cursor-pointer", children: "Lock Capsule" })] })] })] }) }))] }) }));
};
exports.LettersSection = LettersSection;
