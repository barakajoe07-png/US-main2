"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PetModal = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const lucide_react_1 = require("lucide-react");
const petLogic_1 = require("../../utils/petLogic");
const PetModal = ({ isOpen, onClose, petMood, onUpdateMood, onTriggerAnimation, onSetLoftMode, onStartGame, currentMode, }) => {
    const [messages, setMessages] = (0, react_1.useState)([
        {
            id: '1',
            sender: 'pet',
            text: "Yo John & partner! I was just doing 360-spins on the living room rug. What are we getting into right now? Dance party, trivia roast, or late night snacks?",
            time: 'Just now',
        },
    ]);
    const [inputText, setInputText] = (0, react_1.useState)('');
    const [isLoading, setIsLoading] = (0, react_1.useState)(false);
    const [voiceEnabled, setVoiceEnabled] = (0, react_1.useState)(false);
    const chatEndRef = (0, react_1.useRef)(null);
    (0, react_1.useEffect)(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);
    const speakText = (text) => {
        if (!voiceEnabled || !window.speechSynthesis)
            return;
        try {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.pitch = 1.35;
            utterance.rate = 1.1;
            window.speechSynthesis.speak(utterance);
        }
        catch (e) {
            console.warn('Speech synthesis error:', e);
        }
    };
    const handleSendMessage = async (textToSend) => {
        const text = (textToSend || inputText).trim();
        if (!text || isLoading)
            return;
        const userMsg = {
            id: String(Date.now()),
            sender: 'user',
            text,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, userMsg]);
        setInputText('');
        setIsLoading(true);
        try {
            const history = messages.slice(-4).map((m) => ({
                role: m.sender === 'user' ? 'user' : 'model',
                text: m.text,
            }));
            const res = await fetch('/api/pet/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: text,
                    mood: petMood,
                    currentMode,
                    history,
                }),
            });
            const data = await res.json();
            const replyText = data.reply || "I'm vibing to the beat! What's next?";
            const petMsg = {
                id: String(Date.now() + 1),
                sender: 'pet',
                text: replyText,
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            };
            setMessages((prev) => [...prev, petMsg]);
            speakText(replyText);
            // Execute structured tool calls
            if (Array.isArray(data.toolCalls)) {
                for (const tc of data.toolCalls) {
                    if (tc.name === 'change_lighting' && tc.args?.mode) {
                        onSetLoftMode(tc.args.mode);
                    }
                    else if (tc.name === 'play_animation' && tc.args?.animation) {
                        onTriggerAnimation(tc.args.animation);
                    }
                    else if (tc.name === 'start_game' && tc.args?.gameType) {
                        onStartGame(tc.args.gameType);
                    }
                }
            }
            const nextMood = (0, petLogic_1.applyPetInteraction)(petMood, 'chat');
            onUpdateMood(nextMood);
        }
        catch (err) {
            console.error('Pet chat failed:', err);
            const fallbackMsg = {
                id: String(Date.now() + 1),
                sender: 'pet',
                text: "My neural antennas got a bit fuzzy, but I'm still ready to party! Let's blast the music!",
                time: 'Just now',
            };
            setMessages((prev) => [...prev, fallbackMsg]);
        }
        finally {
            setIsLoading(false);
        }
    };
    const handleQuickInteraction = (type) => {
        const nextMood = (0, petLogic_1.applyPetInteraction)(petMood, type);
        onUpdateMood(nextMood);
        if (type === 'pet') {
            onTriggerAnimation('celebrating');
            const msg = {
                id: String(Date.now()),
                sender: 'pet',
                text: "*purrs happily* Best scritches ever! You two are my favorite humans in the galaxy.",
                time: 'Just now',
            };
            setMessages((prev) => [...prev, msg]);
            speakText(msg.text);
        }
        else if (type === 'feed') {
            onTriggerAnimation('jumping');
            const msg = {
                id: String(Date.now()),
                sender: 'pet',
                text: "*munch munch* Turbo energy snacks! Battery charged to 100%! Ready to cause good chaos!",
                time: 'Just now',
            };
            setMessages((prev) => [...prev, msg]);
            speakText(msg.text);
        }
        else if (type === 'dance') {
            onTriggerAnimation('dancing');
            const msg = {
                id: String(Date.now()),
                sender: 'pet',
                text: "LET'S GO! Moving like nobody's watching except the entire cyberpunk skyline!",
                time: 'Just now',
            };
            setMessages((prev) => [...prev, msg]);
            speakText(msg.text);
        }
    };
    if (!isOpen)
        return null;
    return ((0, jsx_runtime_1.jsx)("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-4 clay-backdrop", children: (0, jsx_runtime_1.jsxs)("div", { className: "relative w-full max-w-2xl clay-surface-elevated overflow-hidden flex flex-col max-h-[88vh]", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between px-6 py-4 border-b border-slate-700/60 bg-slate-900/40", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-3.5", children: [(0, jsx_runtime_1.jsx)("div", { className: "w-11 h-11 clay-btn-blue flex items-center justify-center text-white shrink-0", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Bot, { size: 24 }) }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)("h2", { className: "type-heading", children: "Pixel" }), (0, jsx_runtime_1.jsx)("span", { className: "text-slate-500", "aria-hidden": "true", children: "\u00B7" }), (0, jsx_runtime_1.jsx)("span", { className: "type-kicker text-blue-400", children: "Living AI Roommate" })] }), (0, jsx_runtime_1.jsx)("p", { className: "type-meta text-slate-400", children: "Playful \u00B7 Mischievous \u00B7 Music-Addicted" })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)("button", { onClick: () => setVoiceEnabled(!voiceEnabled), className: `px-3 py-1.5 text-xs font-bold cursor-pointer ${voiceEnabled ? 'clay-btn-blue' : 'clay-btn-neutral text-slate-400'}`, title: voiceEnabled ? 'Mute voice synthesis' : 'Enable voice responses', children: (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-1.5", children: [voiceEnabled ? (0, jsx_runtime_1.jsx)(lucide_react_1.Volume2, { size: 15 }) : (0, jsx_runtime_1.jsx)(lucide_react_1.VolumeX, { size: 15 }), (0, jsx_runtime_1.jsx)("span", { className: "hidden sm:inline", children: voiceEnabled ? 'Voice On' : 'Voice Off' })] }) }), (0, jsx_runtime_1.jsx)("button", { onClick: onClose, className: "p-2 clay-btn-neutral text-slate-400 hover:text-white cursor-pointer", children: (0, jsx_runtime_1.jsx)(lucide_react_1.X, { size: 17 }) })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-2 sm:grid-cols-4 gap-3 px-6 py-3.5 bg-slate-950/40 border-b border-slate-800 text-xs", children: [(0, jsx_runtime_1.jsxs)("div", { className: "clay-well p-2.5", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex justify-between text-slate-400 mb-1.5 font-medium", children: [(0, jsx_runtime_1.jsxs)("span", { className: "flex items-center gap-1", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Smile, { size: 13, className: "text-blue-400" }), " Happiness"] }), (0, jsx_runtime_1.jsxs)("span", { className: "font-bold text-white", children: [petMood.happiness, "%"] })] }), (0, jsx_runtime_1.jsx)("div", { className: "w-full bg-slate-900 h-2 rounded-full overflow-hidden shadow-inner", children: (0, jsx_runtime_1.jsx)("div", { className: "bg-blue-500 h-full rounded-full transition-all duration-300 shadow-[0_0_8px_rgba(59,130,246,0.5)]", style: { width: `${petMood.happiness}%` } }) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "clay-well p-2.5", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex justify-between text-slate-400 mb-1.5 font-medium", children: [(0, jsx_runtime_1.jsxs)("span", { className: "flex items-center gap-1", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Zap, { size: 13, className: "text-amber-400" }), " Energy"] }), (0, jsx_runtime_1.jsxs)("span", { className: "font-bold text-white", children: [petMood.energy, "%"] })] }), (0, jsx_runtime_1.jsx)("div", { className: "w-full bg-slate-900 h-2 rounded-full overflow-hidden shadow-inner", children: (0, jsx_runtime_1.jsx)("div", { className: "bg-amber-400 h-full rounded-full transition-all duration-300 shadow-[0_0_8px_rgba(251,191,36,0.5)]", style: { width: `${petMood.energy}%` } }) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "clay-well p-2.5", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex justify-between text-slate-400 mb-1.5 font-medium", children: [(0, jsx_runtime_1.jsxs)("span", { className: "flex items-center gap-1", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Heart, { size: 13, className: "text-rose-400" }), " Affection"] }), (0, jsx_runtime_1.jsxs)("span", { className: "font-bold text-white", children: [petMood.affection, "%"] })] }), (0, jsx_runtime_1.jsx)("div", { className: "w-full bg-slate-900 h-2 rounded-full overflow-hidden shadow-inner", children: (0, jsx_runtime_1.jsx)("div", { className: "bg-rose-500 h-full rounded-full transition-all duration-300 shadow-[0_0_8px_rgba(244,63,94,0.5)]", style: { width: `${petMood.affection}%` } }) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "clay-well p-2.5", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex justify-between text-slate-400 mb-1.5 font-medium", children: [(0, jsx_runtime_1.jsxs)("span", { className: "flex items-center gap-1", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Sparkles, { size: 13, className: "text-cyan-400" }), " Playfulness"] }), (0, jsx_runtime_1.jsxs)("span", { className: "font-bold text-white", children: [petMood.playfulness, "%"] })] }), (0, jsx_runtime_1.jsx)("div", { className: "w-full bg-slate-900 h-2 rounded-full overflow-hidden shadow-inner", children: (0, jsx_runtime_1.jsx)("div", { className: "bg-cyan-400 h-full rounded-full transition-all duration-300 shadow-[0_0_8px_rgba(34,211,238,0.5)]", style: { width: `${petMood.playfulness}%` } }) })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2.5 px-6 py-3 border-b border-slate-800/80 overflow-x-auto scrollbar-none", children: [(0, jsx_runtime_1.jsxs)("button", { onClick: () => handleQuickInteraction('pet'), className: "flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold clay-btn-red cursor-pointer whitespace-nowrap", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Heart, { size: 14 }), (0, jsx_runtime_1.jsx)("span", { children: "Pet Pixel" })] }), (0, jsx_runtime_1.jsxs)("button", { onClick: () => handleQuickInteraction('feed'), className: "flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold clay-btn-yellow cursor-pointer whitespace-nowrap", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Coffee, { size: 14 }), (0, jsx_runtime_1.jsx)("span", { children: "Snack Treat" })] }), (0, jsx_runtime_1.jsxs)("button", { onClick: () => handleQuickInteraction('dance'), className: "flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold clay-btn-blue cursor-pointer whitespace-nowrap", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Music2, { size: 14 }), (0, jsx_runtime_1.jsx)("span", { children: "Dance Off!" })] }), (0, jsx_runtime_1.jsxs)("button", { onClick: () => handleSendMessage('Roast us lovingly based on our memories!'), className: "flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold clay-btn-neutral hover:text-white cursor-pointer whitespace-nowrap", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Flame, { size: 14, className: "text-rose-400" }), (0, jsx_runtime_1.jsx)("span", { children: "Roast Us!" })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex-1 overflow-y-auto p-6 space-y-3.5 min-h-[250px] bg-slate-950/20", children: [messages.map((m) => ((0, jsx_runtime_1.jsxs)("div", { className: `flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`, children: [(0, jsx_runtime_1.jsx)("div", { className: `max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${m.sender === 'user'
                                        ? 'clay-btn-blue text-white rounded-tr-none'
                                        : 'clay-surface text-slate-100 rounded-tl-none'}`, children: m.text }), (0, jsx_runtime_1.jsx)("span", { className: "text-[10px] text-slate-400 font-medium mt-1 px-1", children: m.time })] }, m.id))), isLoading && ((0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2 text-xs text-blue-300 clay-surface px-4 py-2.5 w-fit", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Bot, { size: 16, className: "text-blue-400" }), (0, jsx_runtime_1.jsx)("span", { children: "Pixel is cooking up something mischievous..." })] })), (0, jsx_runtime_1.jsx)("div", { ref: chatEndRef })] }), (0, jsx_runtime_1.jsxs)("div", { className: "p-4 bg-slate-950/60 border-t border-slate-800 flex items-center gap-2.5", children: [(0, jsx_runtime_1.jsx)("input", { type: "text", value: inputText, onChange: (e) => setInputText(e.target.value), onKeyDown: (e) => e.key === 'Enter' && handleSendMessage(), placeholder: "Talk to Pixel... (e.g. 'Turn up the party lights' or 'Tell us a joke')", className: "flex-1 clay-well px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all" }), (0, jsx_runtime_1.jsxs)("button", { onClick: () => handleSendMessage(), disabled: !inputText.trim() || isLoading, className: "px-5 py-3 clay-btn-blue disabled:opacity-40 text-sm font-bold flex items-center gap-2 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Send, { size: 15 }), (0, jsx_runtime_1.jsx)("span", { className: "hidden sm:inline", children: "Send" })] })] })] }) }));
};
exports.PetModal = PetModal;
