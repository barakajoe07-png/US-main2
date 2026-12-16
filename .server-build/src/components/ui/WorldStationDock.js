"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorldStationDock = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const lucide_react_1 = require("lucide-react");
const canvas_confetti_1 = __importDefault(require("canvas-confetti"));
const audioEngine_1 = require("../../utils/audioEngine");
const gameLogic_1 = require("../../utils/gameLogic");
const WorldStationDock = ({ activeStation, onSelectStation, onExitStation, currentMode, onSetLoftMode, isPlayingMusic, onToggleMusic, currentTrack, onSelectTrack, petMood, onUpdatePetMood, onTriggerPetAnimation, onTriggerChaos, isCollapsed, onToggleCollapse, onOpenPolaroidWall, onOpenPoemsModal, onOpenAtlasModal, onOpenBeatGameModal, onOpenLiveVoiceModal, }) => {
    // Station-specific states
    // Fridge state
    const [fridgeNotification, setFridgeNotification] = (0, react_1.useState)(null);
    // Bed Peace / Weed state
    const [weedNotification, setWeedNotification] = (0, react_1.useState)(null);
    const [selectedStrain, setSelectedStrain] = (0, react_1.useState)('Bed Peace Haze');
    const [isBluntLit, setIsBluntLit] = (0, react_1.useState)(false);
    // Pet chat state
    const [petChatText, setPetChatText] = (0, react_1.useState)('');
    const [petReply, setPetReply] = (0, react_1.useState)("Yo Mr. & Mrs. Slappy! Rolling up, vibing to Jhené Aiko, or raiding the fridge? I'm down for whatever!");
    const [isPetThinking, setIsPetThinking] = (0, react_1.useState)(false);
    // Arcade state
    const [arcadeTab, setArcadeTab] = (0, react_1.useState)('who_said_that');
    const [todIndex, setTodIndex] = (0, react_1.useState)(0);
    const [triviaIndex, setTriviaIndex] = (0, react_1.useState)(0);
    const [userAnswers, setUserAnswers] = (0, react_1.useState)({});
    const [selectedOption, setSelectedOption] = (0, react_1.useState)(null);
    const [isAnswerSubmitted, setIsAnswerSubmitted] = (0, react_1.useState)(false);
    // DJ Wars Mini-Game State
    const [djWarsRoundIndex, setDjWarsRoundIndex] = (0, react_1.useState)(0);
    const [djWarsScore, setDjWarsScore] = (0, react_1.useState)(0);
    const [djWarsStreak, setDjWarsStreak] = (0, react_1.useState)(0);
    const [djWarsFeedback, setDjWarsFeedback] = (0, react_1.useState)(null);
    const [djWarsActivePad, setDjWarsActivePad] = (0, react_1.useState)(null);
    const [isDjWarsRunning, setIsDjWarsRunning] = (0, react_1.useState)(false);
    // Who Said That? Mini-Game State
    const [wstIndex, setWstIndex] = (0, react_1.useState)(0);
    const [wstSelectedSpeaker, setWstSelectedSpeaker] = (0, react_1.useState)(null);
    const [wstScore, setWstScore] = (0, react_1.useState)(0);
    const [wstAnswered, setWstAnswered] = (0, react_1.useState)(false);
    // Secret Bedside Drawer State
    const [isDrawerUnlocked, setIsDrawerUnlocked] = (0, react_1.useState)(false);
    const [drawerPasscode, setDrawerPasscode] = (0, react_1.useState)('');
    const [drawerError, setDrawerError] = (0, react_1.useState)(false);
    // Coffee Table Challenge State
    const [rolledDice, setRolledDice] = (0, react_1.useState)([4, 2]);
    const [currentChallenge, setCurrentChallenge] = (0, react_1.useState)(null);
    // Gallery Inside Jokes state
    const [insideJokes, setInsideJokes] = (0, react_1.useState)([
        { id: '1', title: '3 AM Waffle House Escape', note: 'Mrs. Slappy declared hashbrowns the official food of our universe.', author: 'Mr. Slappy' },
        { id: '2', title: 'Bed Peace Sunday Mornings', note: 'Rolling up with Jhené Aiko on repeat while sunlight dances through the balcony.', author: 'Mrs. Slappy' },
        { id: '3', title: 'The Nano Banana Heist', note: 'Still laughing about the neon pop art museum trip where we swore we’d build our own loft.', author: 'Both' },
    ]);
    const [newJokeTitle, setNewJokeTitle] = (0, react_1.useState)('');
    const [newJokeNote, setNewJokeNote] = (0, react_1.useState)('');
    const [isAddingJoke, setIsAddingJoke] = (0, react_1.useState)(false);
    // Volume slider
    const [volume, setVolume] = (0, react_1.useState)(audioEngine_1.audioEngine.getVolume());
    // Handle Fridge snack grab
    const handleGrabSnack = (snackName, message, petBoost) => {
        audioEngine_1.audioEngine.playSfx('pop');
        setFridgeNotification(message);
        (0, canvas_confetti_1.default)({ particleCount: 40, spread: 50, origin: { y: 0.7 } });
        onTriggerPetAnimation('jumping');
        onUpdatePetMood({
            ...petMood,
            happiness: Math.min(100, petMood.happiness + (petBoost.happiness || 10)),
            energy: Math.min(100, petMood.energy + (petBoost.energy || 10)),
        });
        setTimeout(() => setFridgeNotification(null), 4000);
    };
    // Handle Weed actions
    const handleLightBlunt = () => {
        setIsBluntLit(true);
        audioEngine_1.audioEngine.playSfx('laser');
        setWeedNotification(`🔥 Lit up a fresh ${selectedStrain}! Sweet clouds rising over Bed Peace.`);
        onSetLoftMode('chill');
        (0, canvas_confetti_1.default)({ particleCount: 30, spread: 60, origin: { y: 0.6 } });
        setTimeout(() => setWeedNotification(null), 5000);
    };
    const handlePassBlunt = (target) => {
        audioEngine_1.audioEngine.playSfx('purr');
        setWeedNotification(`💨 Passed the blunt to ${target}! "Best smoke session in our universe."`);
        setTimeout(() => setWeedNotification(null), 4500);
    };
    const handleStrumGuitar = () => {
        audioEngine_1.audioEngine.playSfx('bell');
        setWeedNotification('🎸 Strummed smooth Bed Peace acoustic chords...');
        setTimeout(() => setWeedNotification(null), 3000);
    };
    // Handle Pet talk
    const handleSendPetTalk = async () => {
        if (!petChatText.trim() || isPetThinking)
            return;
        const text = petChatText.trim();
        setPetChatText('');
        setIsPetThinking(true);
        try {
            const res = await fetch('/api/pet/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: text,
                    mood: petMood,
                    currentMode,
                    history: [],
                }),
            });
            const data = await res.json();
            setPetReply(data.reply || "Vibing to the maximum with Mr. & Mrs. Slappy!");
            audioEngine_1.audioEngine.playSfx('pop');
            onTriggerPetAnimation('dancing');
        }
        catch {
            setPetReply("Caught in a sweet smoke cloud, but I love you two!");
        }
        finally {
            setIsPetThinking(false);
        }
    };
    // Quick Pet interactions
    const handlePetAction = (action) => {
        if (action === 'pet') {
            audioEngine_1.audioEngine.playSfx('purr');
            onTriggerPetAnimation('celebrating');
            onUpdatePetMood({ ...petMood, happiness: Math.min(100, petMood.happiness + 8), affection: Math.min(100, petMood.affection + 10) });
            setPetReply("*purrs happily* Mr. & Mrs. Slappy are the best loft parents in existence.");
        }
        else if (action === 'snack') {
            handleGrabSnack('Turbo Pet Bites', "Pixel munched a treat from the fridge! 100% hyped!", { happiness: 15, energy: 20 });
        }
        else if (action === 'dance') {
            audioEngine_1.audioEngine.playSfx('pop');
            onTriggerPetAnimation('dancing');
            setPetReply("Slappy dance-off initiated! Turn that bass up!");
        }
        else if (action === 'roast') {
            audioEngine_1.audioEngine.playSfx('pop');
            const roasts = [
                "Mr. Slappy says he has high tolerance, but who fell asleep 10 minutes into the movie on Bed Peace?",
                "Mrs. Slappy promised she was only getting 'one cookie' from the fridge, yet here we are!",
                "You two have been in Bed Peace so long you've practically become honorary pillows!",
            ];
            setPetReply(roasts[Math.floor(Math.random() * roasts.length)]);
        }
    };
    // Trivia handling
    const currentTrivia = gameLogic_1.PRESET_TRIVIA[triviaIndex];
    const handleSelectTriviaAnswer = (idx) => {
        if (isAnswerSubmitted)
            return;
        setSelectedOption(idx);
        setIsAnswerSubmitted(true);
        setUserAnswers((prev) => ({ ...prev, [currentTrivia.id]: idx }));
        if (idx === currentTrivia.correctIndex) {
            audioEngine_1.audioEngine.playSfx('pop');
            (0, canvas_confetti_1.default)({ particleCount: 35, spread: 45, origin: { y: 0.7 } });
        }
    };
    const handleNextTrivia = () => {
        setSelectedOption(null);
        setIsAnswerSubmitted(false);
        setTriviaIndex((prev) => (prev + 1) % gameLogic_1.PRESET_TRIVIA.length);
    };
    // Add Inside Joke
    const handleAddInsideJoke = (e) => {
        e.preventDefault();
        if (!newJokeTitle.trim() || !newJokeNote.trim())
            return;
        const joke = {
            id: String(Date.now()),
            title: newJokeTitle.trim(),
            note: newJokeNote.trim(),
            author: 'Mr. & Mrs. Slappy',
        };
        setInsideJokes((prev) => [joke, ...prev]);
        setNewJokeTitle('');
        setNewJokeNote('');
        setIsAddingJoke(false);
        audioEngine_1.audioEngine.playSfx('pop');
        (0, canvas_confetti_1.default)({ particleCount: 40, spread: 60, origin: { y: 0.7 } });
    };
    return ((0, jsx_runtime_1.jsxs)("div", { className: `fixed bottom-3 left-1/2 -translate-x-1/2 z-40 w-full max-w-4xl px-3 transition-all duration-300 ${isCollapsed ? 'translate-y-[calc(100%+1rem)]' : 'translate-y-0'}`, children: [(0, jsx_runtime_1.jsx)("div", { className: "flex justify-center mb-1.5", children: (0, jsx_runtime_1.jsxs)("button", { onClick: onToggleCollapse, role: "switch", "aria-checked": !isCollapsed, "aria-label": isCollapsed ? 'Extend HUD Controls' : 'Retract HUD for Cinema Mode', className: "cyber-hud px-4 py-1.5 text-[11px] font-mono font-bold text-slate-300 hover:text-white flex items-center gap-2 cursor-pointer shadow-lg transition-all border-cyan-500/40 hover:border-cyan-400 group", children: [(0, jsx_runtime_1.jsx)("div", { className: "cyber-corner-tl" }), (0, jsx_runtime_1.jsx)("div", { className: "cyber-corner-br" }), (0, jsx_runtime_1.jsx)("span", { className: `w-2 h-2 rounded-full transition-colors ${isCollapsed ? 'cyber-led-off' : 'cyber-led-cyan'}` }), (0, jsx_runtime_1.jsx)("span", { className: "tracking-wider", children: isCollapsed ? '[+] EXTEND HUD CONTROLS' : '[-] COCKPIT CINEMA RETRACT (H)' }), isCollapsed ? (0, jsx_runtime_1.jsx)(lucide_react_1.ChevronUp, { size: 12, className: "text-cyan-400" }) : (0, jsx_runtime_1.jsx)(lucide_react_1.ChevronDown, { size: 12, className: "text-cyan-400" })] }) }), (0, jsx_runtime_1.jsxs)("div", { className: "cyber-hud-elevated p-3 sm:p-4 border-cyan-500/40 shadow-[0_20px_50px_rgba(0,0,0,0.8)] backdrop-blur-none relative", children: [(0, jsx_runtime_1.jsx)("div", { className: "cyber-corner-tl" }), (0, jsx_runtime_1.jsx)("div", { className: "cyber-corner-br" }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-col gap-2 pb-2.5 mb-2.5 border-b border-cyan-500/20", children: [(0, jsx_runtime_1.jsx)("div", { className: "flex flex-wrap items-center justify-between gap-2", children: (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [activeStation !== 'overview' && ((0, jsx_runtime_1.jsxs)("button", { onClick: onExitStation, className: "px-2.5 py-1 rounded bg-slate-900 border border-slate-600 hover:border-cyan-400 text-[10px] font-mono font-bold text-slate-200 hover:text-white flex items-center gap-1 cursor-pointer transition-colors", title: "Back to Loft Overview (Esc)", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.ArrowLeft, { size: 12, className: "text-cyan-400" }), (0, jsx_runtime_1.jsx)("span", { className: "text-cyan-300", children: "[ESC]" }), (0, jsx_runtime_1.jsx)("span", { children: "OVERVIEW" })] })), (0, jsx_runtime_1.jsxs)("span", { className: "text-[11px] font-mono font-bold tracking-wider text-cyan-300 uppercase flex items-center gap-1.5", children: [(0, jsx_runtime_1.jsx)("span", { className: "w-1.5 h-1.5 rounded-full cyber-led-cyan shrink-0" }), (activeStation === 'lounge' || activeStation === 'coffee_table') && 'LOUNGE · CARAMEL LEATHER & CHALLENGE DICE', activeStation === 'dj_booth' && 'DJ DECK · TURNTABLES & BEAT WARS', activeStation === 'fridge' && 'FRIDGE · MIDNIGHT MUNCHIES & SNACK BAY', (activeStation === 'bed_peace' || activeStation === 'rolling_tray') && 'BED PEACE · JHENÉ AIKO & HERBAL ROLLING', activeStation === 'memory' && 'ART WALL · POLAROIDS & INSIDE JOKES', activeStation === 'gaming' && 'ARCADE · COSMIC BEAT CATCHER & TRIVIA', activeStation === 'pet' && 'PIXEL · AI COMPANION & LIVE VOICE', activeStation === 'poems' && 'BOOKSHELF · POEMS & VERSE COLLECTION', (activeStation === 'balcony' || activeStation === 'atlas') && 'BALCONY & ATLAS · SKYLINE & WORLD PINS', activeStation === 'overview' && 'LOFT COCKPIT · 3D WORLD OVERVIEW'] })] }) }), (0, jsx_runtime_1.jsx)("div", { className: "flex items-center gap-1.5 flex-wrap py-0.5", children: [
                                    { id: 'lounge', num: '01', label: 'LOUNGE', led: 'cyan' },
                                    { id: 'bed_peace', num: '02', label: 'BED PEACE', led: 'amber' },
                                    { id: 'fridge', num: '03', label: 'FRIDGE', led: 'cyan' },
                                    { id: 'dj_booth', num: '04', label: 'DJ DECK', led: 'amber' },
                                    { id: 'memory', num: '05', label: 'ART WALL', led: 'rose' },
                                    { id: 'gaming', num: '06', label: 'ARCADE', led: 'cyan' },
                                    { id: 'poems', num: '07', label: 'POEMS', led: 'amber' },
                                    { id: 'atlas', num: '08', label: 'ATLAS', led: 'cyan' },
                                    { id: 'pet', num: '09', label: 'PIXEL', led: 'cyan' },
                                ].map((stn) => {
                                    const isActive = activeStation === stn.id || (stn.id === 'atlas' && activeStation === 'balcony');
                                    return ((0, jsx_runtime_1.jsxs)("button", { onClick: () => onSelectStation(stn.id), className: `px-2 py-1 text-[10px] font-mono font-bold cursor-pointer transition-all flex items-center gap-1 whitespace-nowrap game-rocker-btn ${isActive
                                            ? stn.led === 'amber'
                                                ? 'active-amber'
                                                : stn.led === 'rose'
                                                    ? 'active-rose'
                                                    : 'active-cyan'
                                            : 'text-slate-400 hover:text-slate-200'}`, children: [(0, jsx_runtime_1.jsx)("span", { className: `w-1.5 h-1.5 rounded-full ${isActive
                                                    ? stn.led === 'amber'
                                                        ? 'cyber-led-amber'
                                                        : stn.led === 'rose'
                                                            ? 'cyber-led-rose'
                                                            : 'cyber-led-cyan'
                                                    : 'cyber-led-off'}` }), (0, jsx_runtime_1.jsx)("span", { className: "opacity-60 text-[9px]", children: stn.num }), (0, jsx_runtime_1.jsx)("span", { children: stn.label })] }, stn.id));
                                }) })] }), activeStation === 'dj_booth' && ((0, jsx_runtime_1.jsxs)("div", { className: "space-y-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-col sm:flex-row items-center justify-between gap-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-3 w-full sm:w-auto", children: [(0, jsx_runtime_1.jsx)("button", { onClick: onToggleMusic, className: "w-11 h-11 rounded-2xl clay-btn-yellow flex items-center justify-center cursor-pointer shrink-0", children: isPlayingMusic ? (0, jsx_runtime_1.jsx)(lucide_react_1.Pause, { size: 20, className: "fill-current" }) : (0, jsx_runtime_1.jsx)(lucide_react_1.Play, { size: 20, className: "fill-current ml-0.5" }) }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)("span", { className: "type-title text-white", children: currentTrack.title }), (0, jsx_runtime_1.jsxs)("span", { className: "type-kicker text-amber-400 font-mono", children: [currentTrack.tempoBpm, " BPM"] })] }), (0, jsx_runtime_1.jsx)("p", { className: "type-meta text-slate-400", children: currentTrack.description })] })] }), (0, jsx_runtime_1.jsxs)("button", { onClick: () => {
                                            audioEngine_1.audioEngine.playSfx('scratch');
                                            (0, canvas_confetti_1.default)({ particleCount: 20, spread: 30, origin: { y: 0.8 } });
                                        }, className: "px-3.5 py-2 clay-btn-yellow text-slate-950 text-xs font-black flex items-center gap-1.5 cursor-pointer shrink-0", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Disc3, { size: 15, className: "animate-spin" }), (0, jsx_runtime_1.jsx)("span", { children: "Scratch Vinyl!" })] })] }), (0, jsx_runtime_1.jsx)("div", { className: "flex items-center gap-2 overflow-x-auto scrollbar-none py-1", children: audioEngine_1.PLAYLIST.map((t) => {
                                    const isSelected = t.id === currentTrack.id;
                                    return ((0, jsx_runtime_1.jsxs)("button", { onClick: () => onSelectTrack(t.id), className: `px-3 py-1.5 text-xs font-bold whitespace-nowrap cursor-pointer transition-all flex items-center gap-1.5 ${isSelected ? 'clay-btn-yellow text-slate-950 ring-1 ring-amber-300' : 'clay-well text-slate-300 hover:text-white'}`, children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Music, { size: 12 }), (0, jsx_runtime_1.jsx)("span", { children: t.title })] }, t.id));
                                }) }), (0, jsx_runtime_1.jsxs)("div", { className: "clay-well p-3 border border-amber-500/20", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between mb-2", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)("div", { className: "w-6 h-6 rounded-lg clay-btn-red flex items-center justify-center text-white", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Trophy, { size: 13 }) }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("span", { className: "type-title text-white text-xs", children: "Activity: DJ Wars Battle" }), (0, jsx_runtime_1.jsxs)("span", { className: "text-[10px] text-amber-400 font-mono ml-2", children: ["Score: ", djWarsScore, " pts \u00B7 Streak: ", djWarsStreak, "x"] })] })] }), (0, jsx_runtime_1.jsx)("button", { onClick: () => {
                                                    setIsDjWarsRunning(!isDjWarsRunning);
                                                    if (!isDjWarsRunning) {
                                                        audioEngine_1.audioEngine.playSfx('portal');
                                                        onSetLoftMode('turn_up');
                                                    }
                                                }, className: `px-3 py-1 rounded-lg text-xs font-black cursor-pointer transition-all ${isDjWarsRunning ? 'clay-btn-red text-white' : 'clay-btn-yellow text-slate-950'}`, children: isDjWarsRunning ? 'Pause Battle' : 'Start DJ Battle!' })] }), isDjWarsRunning ? ((0, jsx_runtime_1.jsxs)("div", { className: "space-y-2.5", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between text-xs", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("span", { className: "text-slate-400", children: "Challenger: " }), (0, jsx_runtime_1.jsx)("span", { className: "text-rose-400 font-bold", children: gameLogic_1.DJ_WARS_ROUNDS[djWarsRoundIndex].slappyChallenger }), (0, jsx_runtime_1.jsx)("p", { className: "text-[11px] text-slate-300 italic mt-0.5", children: gameLogic_1.DJ_WARS_ROUNDS[djWarsRoundIndex].quip })] }), (0, jsx_runtime_1.jsxs)("div", { className: "text-right", children: [(0, jsx_runtime_1.jsxs)("span", { className: "text-amber-400 font-mono font-bold text-xs", children: [gameLogic_1.DJ_WARS_ROUNDS[djWarsRoundIndex].targetBpm, " BPM"] }), (0, jsx_runtime_1.jsx)("div", { className: "text-[10px] text-slate-400", children: gameLogic_1.DJ_WARS_ROUNDS[djWarsRoundIndex].genreName })] })] }), (0, jsx_runtime_1.jsx)("div", { className: "grid grid-cols-4 gap-2", children: ['Kick 808', 'Vocal Chop', 'Vinyl Scratch', 'Soul Chords'].map((padName, pIdx) => {
                                                    const isTriggered = djWarsActivePad === padName;
                                                    return ((0, jsx_runtime_1.jsxs)("button", { onClick: () => {
                                                            setDjWarsActivePad(padName);
                                                            audioEngine_1.audioEngine.playSfx(pIdx === 2 ? 'scratch' : pIdx === 3 ? 'bell' : 'pop');
                                                            setDjWarsScore((prev) => prev + 25);
                                                            setDjWarsStreak((prev) => prev + 1);
                                                            setDjWarsFeedback(`✨ Perfect Beat Match! +25 (${padName})`);
                                                            (0, canvas_confetti_1.default)({ particleCount: 25, spread: 35, origin: { y: 0.75 } });
                                                            onTriggerPetAnimation('dancing');
                                                            setTimeout(() => setDjWarsActivePad(null), 250);
                                                            setTimeout(() => setDjWarsFeedback(null), 2000);
                                                        }, className: `p-3 rounded-xl text-center cursor-pointer transition-all ${isTriggered ? 'clay-btn-yellow scale-95 text-slate-950 ring-2 ring-amber-300' : 'clay-surface text-white hover:border-amber-400'}`, children: [(0, jsx_runtime_1.jsxs)("div", { className: "text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1", children: ["Pad ", pIdx + 1] }), (0, jsx_runtime_1.jsx)("div", { className: "text-xs font-black", children: padName })] }, padName));
                                                }) }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between text-xs pt-1", children: [(0, jsx_runtime_1.jsx)("span", { className: "text-emerald-400 font-bold", children: djWarsFeedback || gameLogic_1.DJ_WARS_ROUNDS[djWarsRoundIndex].comboPrompt }), (0, jsx_runtime_1.jsx)("button", { onClick: () => {
                                                            setDjWarsRoundIndex((prev) => (prev + 1) % gameLogic_1.DJ_WARS_ROUNDS.length);
                                                            audioEngine_1.audioEngine.playSfx('pop');
                                                        }, className: "px-2.5 py-1 text-[11px] font-bold clay-btn-neutral text-slate-300 hover:text-white cursor-pointer", children: "Next Challenger \u2192" })] })] })) : ((0, jsx_runtime_1.jsx)("p", { className: "text-[11px] text-slate-400", children: "Tap \"Start DJ Battle\" to challenge Mr. or Mrs. Slappy to a live beat-matching competition with interactive rhythm pads." }))] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center gap-2 text-xs pt-1 border-t border-slate-800", children: [(0, jsx_runtime_1.jsxs)("span", { className: "text-[10px] font-mono text-cyan-400 font-bold mr-1 flex items-center gap-1", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Zap, { size: 11 }), (0, jsx_runtime_1.jsx)("span", { children: "ATMOSPHERE TOGGLE:" })] }), ['chill', 'turn_up', 'late_night', 'chaos'].map((mode) => {
                                        const isSelected = currentMode === mode;
                                        return ((0, jsx_runtime_1.jsxs)("button", { onClick: () => onSetLoftMode(mode), className: `px-3 py-1 rounded text-[11px] font-mono font-bold capitalize cursor-pointer transition-all flex items-center gap-1.5 game-rocker-btn ${isSelected
                                                ? mode === 'turn_up'
                                                    ? 'active-rose'
                                                    : mode === 'chaos'
                                                        ? 'active-amber'
                                                        : 'active-cyan'
                                                : 'text-slate-400 hover:text-slate-200'}`, children: [(0, jsx_runtime_1.jsx)("span", { className: `w-1.5 h-1.5 rounded-full ${isSelected
                                                        ? mode === 'turn_up'
                                                            ? 'cyber-led-rose'
                                                            : mode === 'chaos'
                                                                ? 'cyber-led-amber'
                                                                : 'cyber-led-cyan'
                                                        : 'cyber-led-off'}` }), (0, jsx_runtime_1.jsx)("span", { children: mode.replace('_', ' ') })] }, mode));
                                    })] })] })), activeStation === 'fridge' && ((0, jsx_runtime_1.jsxs)("div", { className: "space-y-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("h3", { className: "type-title text-white", children: "Munchies Refrigerator (Door Open!)" }), (0, jsx_runtime_1.jsx)("p", { className: "type-meta text-slate-400", children: "Grab real-time snacks for Mr. & Mrs. Slappy or feed Pixel" })] }), fridgeNotification && ((0, jsx_runtime_1.jsx)("div", { className: "type-title text-emerald-400 bg-emerald-950/80 px-3 py-1 rounded-lg border border-emerald-500/30", children: fridgeNotification }))] }), (0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-2 sm:grid-cols-5 gap-2.5", children: [(0, jsx_runtime_1.jsxs)("button", { onClick: () => handleGrabSnack('Pizza', '🍕 Grabbed a hot crispy pizza slice for the couch!', { energy: 15, happiness: 10 }), className: "clay-surface p-2.5 text-left hover:border-amber-400 cursor-pointer transition-all flex flex-col justify-between", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between mb-1", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Pizza, { size: 18, className: "text-amber-400" }), (0, jsx_runtime_1.jsx)("span", { className: "type-kicker text-amber-400", children: "Munch" })] }), (0, jsx_runtime_1.jsx)("div", { className: "type-title text-white text-xs", children: "Hot Pizza Slice" }), (0, jsx_runtime_1.jsx)("div", { className: "type-meta text-slate-400", children: "Late-night craving" })] }), (0, jsx_runtime_1.jsxs)("button", { onClick: () => handleGrabSnack('Cinnamon Roll', '🥮 Glazed cinnamon roll shared in Bed Peace!', { energy: 20, happiness: 15 }), className: "clay-surface p-2.5 text-left hover:border-rose-400 cursor-pointer transition-all flex flex-col justify-between", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between mb-1", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Cookie, { size: 18, className: "text-rose-400" }), (0, jsx_runtime_1.jsx)("span", { className: "type-kicker text-rose-400", children: "Sweet" })] }), (0, jsx_runtime_1.jsx)("div", { className: "type-title text-white text-xs", children: "Cinnamon Rolls" }), (0, jsx_runtime_1.jsx)("div", { className: "type-meta text-slate-400", children: "Sticky & warm" })] }), (0, jsx_runtime_1.jsxs)("button", { onClick: () => handleGrabSnack('Cosmic Slush', '🥤 Iced berry slush with neon bubbles!', { energy: 10, happiness: 10 }), className: "clay-surface p-2.5 text-left hover:border-cyan-400 cursor-pointer transition-all flex flex-col justify-between", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between mb-1", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Wine, { size: 18, className: "text-cyan-400" }), (0, jsx_runtime_1.jsx)("span", { className: "type-kicker text-cyan-400", children: "Chilled" })] }), (0, jsx_runtime_1.jsx)("div", { className: "type-title text-white text-xs", children: "Cosmic Slush" }), (0, jsx_runtime_1.jsx)("div", { className: "type-meta text-slate-400", children: "Berry refreshment" })] }), (0, jsx_runtime_1.jsxs)("button", { onClick: () => handleGrabSnack('Edibles', '🍫 Special infused brownie! Maximum relaxation mode.', { energy: -5, happiness: 25 }), className: "clay-surface p-2.5 text-left hover:border-purple-400 cursor-pointer transition-all flex flex-col justify-between", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between mb-1", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Sparkles, { size: 18, className: "text-purple-400" }), (0, jsx_runtime_1.jsx)("span", { className: "type-kicker text-purple-400", children: "Herb" })] }), (0, jsx_runtime_1.jsx)("div", { className: "type-title text-white text-xs", children: "Brownie Edible" }), (0, jsx_runtime_1.jsx)("div", { className: "type-meta text-slate-400", children: "Cozy couch lock" })] }), (0, jsx_runtime_1.jsxs)("button", { onClick: () => handleGrabSnack('Turbo Snack', '⚡ Pixel leaped into the air and caught the treat!', { energy: 30, happiness: 30 }), className: "clay-surface p-2.5 text-left hover:border-blue-400 cursor-pointer transition-all flex flex-col justify-between col-span-2 sm:col-span-1", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between mb-1", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Zap, { size: 18, className: "text-blue-400" }), (0, jsx_runtime_1.jsx)("span", { className: "type-kicker text-blue-400", children: "Pet" })] }), (0, jsx_runtime_1.jsx)("div", { className: "type-title text-white text-xs", children: "Turbo Pet Bites" }), (0, jsx_runtime_1.jsx)("div", { className: "type-meta text-slate-400", children: "Pure joy boost" })] })] })] })), (activeStation === 'bed_peace' || activeStation === 'rolling_tray') && ((0, jsx_runtime_1.jsxs)("div", { className: "space-y-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("h3", { className: "type-title text-white", children: "Jhen\u00E9 Aiko Bed Peace & Rolling Station" }), (0, jsx_runtime_1.jsx)("p", { className: "type-meta text-slate-400", children: "All-white king duvet \u00B7 Teak nightstand \u00B7 Acoustic chords & smoke" })] }), weedNotification && ((0, jsx_runtime_1.jsx)("div", { className: "type-title text-amber-300 bg-amber-950/80 px-3 py-1 rounded-lg border border-amber-500/30", children: weedNotification }))] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center gap-2", children: [(0, jsx_runtime_1.jsx)("span", { className: "type-meta text-slate-400", children: "Pick Strain:" }), ['Bed Peace Haze', 'Purple Slappy Kush', 'Banana Dream', 'Cyber Gelato'].map((strain) => ((0, jsx_runtime_1.jsxs)("button", { onClick: () => {
                                            setSelectedStrain(strain);
                                            audioEngine_1.audioEngine.playSfx('pop');
                                        }, className: `px-3 py-1 text-xs font-bold rounded-lg cursor-pointer transition-all ${selectedStrain === strain ? 'clay-btn-yellow text-slate-950' : 'clay-well text-slate-400'}`, children: ["\uD83C\uDF3F ", strain] }, strain)))] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center gap-2 pt-1", children: [(0, jsx_runtime_1.jsxs)("button", { onClick: handleLightBlunt, className: "px-4 py-2 text-xs font-black clay-btn-yellow text-slate-950 flex items-center gap-1.5 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Flame, { size: 15 }), (0, jsx_runtime_1.jsx)("span", { children: "Light Up Joint" })] }), (0, jsx_runtime_1.jsx)("button", { onClick: () => handlePassBlunt('Mrs. Slappy'), className: "px-3.5 py-2 text-xs font-bold clay-btn-blue text-white flex items-center gap-1.5 cursor-pointer", children: (0, jsx_runtime_1.jsx)("span", { children: "Pass to Mrs. Slappy" }) }), (0, jsx_runtime_1.jsx)("button", { onClick: () => handlePassBlunt('Mr. Slappy'), className: "px-3.5 py-2 text-xs font-bold clay-btn-red text-white flex items-center gap-1.5 cursor-pointer", children: (0, jsx_runtime_1.jsx)("span", { children: "Pass to Mr. Slappy" }) }), (0, jsx_runtime_1.jsxs)("button", { onClick: () => {
                                            onSelectTrack('bed_peace_vibe');
                                            onSetLoftMode('chill');
                                            audioEngine_1.audioEngine.playSfx('pop');
                                        }, className: "px-3.5 py-2 text-xs font-bold clay-btn-neutral text-amber-300 hover:text-white flex items-center gap-1.5 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Music, { size: 14 }), (0, jsx_runtime_1.jsx)("span", { children: "Play Bed Peace Soundtrack" })] }), (0, jsx_runtime_1.jsx)("button", { onClick: handleStrumGuitar, className: "px-3 py-2 text-xs font-bold clay-well text-slate-300 hover:text-white flex items-center gap-1.5 cursor-pointer", children: (0, jsx_runtime_1.jsx)("span", { children: "\uD83C\uDFB8 Strum Guitar" }) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "clay-well p-3 border border-amber-500/30", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between mb-2", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)("div", { className: "w-6 h-6 rounded-lg clay-btn-yellow flex items-center justify-center text-slate-950 font-bold text-xs", children: "\uD83D\uDD10" }), (0, jsx_runtime_1.jsx)("span", { className: "type-title text-white text-xs", children: "Activity: Teak Nightstand Secret Drawer" })] }), isDrawerUnlocked && ((0, jsx_runtime_1.jsx)("button", { onClick: () => {
                                                    setIsDrawerUnlocked(false);
                                                    audioEngine_1.audioEngine.playSfx('pop');
                                                }, className: "px-2.5 py-1 text-[11px] font-bold clay-btn-neutral text-slate-300 cursor-pointer", children: "Lock Drawer" }))] }), !isDrawerUnlocked ? ((0, jsx_runtime_1.jsxs)("div", { className: "flex flex-col sm:flex-row items-center gap-2.5", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex-1 text-xs text-slate-300", children: [(0, jsx_runtime_1.jsx)("span", { className: "font-semibold text-amber-300", children: "Locked Drawer: " }), "Passcode clue: What shines above our balcony, or coastal calm? (Try ", (0, jsx_runtime_1.jsx)("span", { className: "font-mono text-cyan-300", children: "STARS" }), " or ", (0, jsx_runtime_1.jsx)("span", { className: "font-mono text-cyan-300", children: "COAST" }), ")"] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-1.5 w-full sm:w-auto", children: [(0, jsx_runtime_1.jsx)("input", { type: "text", maxLength: 8, value: drawerPasscode, onChange: (e) => {
                                                            setDrawerPasscode(e.target.value.toUpperCase());
                                                            setDrawerError(false);
                                                        }, onKeyDown: (e) => {
                                                            if (e.key === 'Enter') {
                                                                const code = drawerPasscode.trim().toUpperCase();
                                                                if (['STARS', 'COAST', 'SLAPPY', 'LOVE', 'PEACE', 'JHENE'].includes(code)) {
                                                                    setIsDrawerUnlocked(true);
                                                                    audioEngine_1.audioEngine.playSfx('portal');
                                                                    (0, canvas_confetti_1.default)({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
                                                                }
                                                                else {
                                                                    setDrawerError(true);
                                                                    audioEngine_1.audioEngine.playSfx('laser');
                                                                }
                                                            }
                                                        }, placeholder: "CODE (e.g. STARS)", className: "w-32 clay-surface px-3 py-1.5 text-xs font-mono font-bold text-white text-center uppercase tracking-wider focus:outline-none border border-amber-500/40" }), (0, jsx_runtime_1.jsx)("button", { onClick: () => {
                                                            const code = drawerPasscode.trim().toUpperCase();
                                                            if (['STARS', 'COAST', 'SLAPPY', 'LOVE', 'PEACE', 'JHENE'].includes(code)) {
                                                                setIsDrawerUnlocked(true);
                                                                audioEngine_1.audioEngine.playSfx('portal');
                                                                (0, canvas_confetti_1.default)({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
                                                            }
                                                            else {
                                                                setDrawerError(true);
                                                                audioEngine_1.audioEngine.playSfx('laser');
                                                            }
                                                        }, className: "px-3.5 py-1.5 text-xs font-black clay-btn-yellow text-slate-950 cursor-pointer shrink-0", children: "Unlock" })] }), drawerError && ((0, jsx_runtime_1.jsx)("span", { className: "text-[11px] text-rose-400 font-bold", children: "Incorrect code! Clue: STARS or COAST" }))] })) : ((0, jsx_runtime_1.jsxs)("div", { className: "space-y-2.5", children: [(0, jsx_runtime_1.jsx)("div", { className: "text-[11px] font-bold text-emerald-400 flex items-center gap-1.5", children: (0, jsx_runtime_1.jsx)("span", { children: "\u2728 Drawer Unlocked: Handwritten Slappy Keepsakes & Love Letters" }) }), (0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs", children: [(0, jsx_runtime_1.jsxs)("div", { className: "clay-surface p-2.5 border border-amber-500/30", children: [(0, jsx_runtime_1.jsx)("div", { className: "text-[10px] font-bold text-amber-400 uppercase tracking-wider mb-1", children: "To Mrs. Slappy \uD83D\uDC8C" }), (0, jsx_runtime_1.jsx)("p", { className: "text-slate-200 italic leading-relaxed text-[11px]", children: "\"From singing Bed Peace in empty parking lots to building this whole universe together, there is no one else I'd ever want to raid the fridge with at 3 AM. You're my peace, my favorite laughter, and my home. Forever & always.\"" }), (0, jsx_runtime_1.jsx)("div", { className: "text-[10px] text-slate-400 text-right mt-1", children: "\u2014 Mr. Slappy" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "clay-surface p-2.5 border border-rose-500/30", children: [(0, jsx_runtime_1.jsx)("div", { className: "text-[10px] font-bold text-rose-400 uppercase tracking-wider mb-1", children: "To Mr. Slappy \uD83D\uDC8C" }), (0, jsx_runtime_1.jsx)("p", { className: "text-slate-200 italic leading-relaxed text-[11px]", children: "\"Even when you swear you won't fall asleep during the movie and start snoring 6 minutes in, I look at you and know I won the jackpot. Thank you for dancing with me in grocery aisles and loving me completely.\"" }), (0, jsx_runtime_1.jsx)("div", { className: "text-[10px] text-slate-400 text-right mt-1", children: "\u2014 Mrs. Slappy" })] })] })] }))] })] })), (activeStation === 'lounge' || activeStation === 'coffee_table') && ((0, jsx_runtime_1.jsxs)("div", { className: "space-y-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("h3", { className: "type-title text-white", children: "Caramel Leather Sectional & Living Room" }), (0, jsx_runtime_1.jsx)("p", { className: "type-meta text-slate-400", children: "Warm saddle leather \u00B7 Moroccan rug \u00B7 Ceramic his & hers mugs \u00B7 Challenge Dice" })] }), (0, jsx_runtime_1.jsxs)("button", { onClick: () => {
                                            audioEngine_1.audioEngine.playSfx('purr');
                                            (0, canvas_confetti_1.default)({ particleCount: 30, spread: 50, origin: { y: 0.7 } });
                                            onUpdatePetMood({ ...petMood, happiness: Math.min(100, petMood.happiness + 15), affection: Math.min(100, petMood.affection + 20) });
                                            onTriggerPetAnimation('jumping');
                                        }, className: "px-3 py-1.5 text-xs font-bold clay-btn-red text-white flex items-center gap-1.5 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Heart, { size: 14 }), (0, jsx_runtime_1.jsx)("span", { children: "Cuddle on Sofa" })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center gap-2", children: [(0, jsx_runtime_1.jsxs)("button", { onClick: () => {
                                            audioEngine_1.audioEngine.playSfx('pop');
                                            setFridgeNotification('☕ Sipped warm coffee from the ceramic mug! Energy up!');
                                            setTimeout(() => setFridgeNotification(null), 3500);
                                        }, className: "px-3 py-1.5 text-xs font-bold clay-btn-neutral text-slate-200 hover:text-white flex items-center gap-1.5 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Coffee, { size: 14, className: "text-amber-400" }), (0, jsx_runtime_1.jsx)("span", { children: "Sip Coffee (His & Hers)" })] }), (0, jsx_runtime_1.jsxs)("button", { onClick: () => {
                                            audioEngine_1.audioEngine.playSfx('pop');
                                            onSetLoftMode('late_night');
                                        }, className: "px-3 py-1.5 text-xs font-bold clay-btn-blue text-white flex items-center gap-1.5 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Moon, { size: 14 }), (0, jsx_runtime_1.jsx)("span", { children: "Dim Living Room Lights" })] }), (0, jsx_runtime_1.jsxs)("button", { onClick: () => {
                                            audioEngine_1.audioEngine.playSfx('bell');
                                            onSelectStation('gaming');
                                        }, className: "px-3 py-1.5 text-xs font-bold clay-btn-yellow text-slate-950 flex items-center gap-1.5 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Gamepad2, { size: 14 }), (0, jsx_runtime_1.jsx)("span", { children: "Pick Up Game Controller" })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "clay-well p-3 border border-amber-500/20", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between mb-2", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)("div", { className: "w-6 h-6 rounded-lg clay-btn-yellow flex items-center justify-center text-slate-950 font-black text-xs", children: "\uD83C\uDFB2" }), (0, jsx_runtime_1.jsx)("span", { className: "type-title text-white text-xs", children: "Coffee Table Activity: Couple Challenge Dice" })] }), (0, jsx_runtime_1.jsx)("button", { onClick: () => {
                                                    const d1 = Math.floor(Math.random() * 6) + 1;
                                                    const d2 = Math.floor(Math.random() * 6) + 1;
                                                    setRolledDice([d1, d2]);
                                                    audioEngine_1.audioEngine.playSfx('pop');
                                                    (0, canvas_confetti_1.default)({ particleCount: 30, spread: 45, origin: { y: 0.75 } });
                                                    const sum = d1 + d2;
                                                    let chal = '';
                                                    if (d1 === d2) {
                                                        chal = `🔥 DOUBLE ROLL (${d1} & ${d2})! Couple High-Five Dance & confess 1 unfiltered sweet secret to each other.`;
                                                    }
                                                    else if (sum === 7 || sum === 11) {
                                                        chal = `✨ LUCKY ${sum}! Grab a munchies snack from the fridge and feed the first bite to each other.`;
                                                    }
                                                    else if (sum >= 8) {
                                                        chal = `⚡ HIGH ROLL (${sum})! Turn on the DJ booth and hit a 30-second synchronized victory dance.`;
                                                    }
                                                    else {
                                                        chal = `🛋️ COZY ROLL (${sum})! 20 seconds of uninterrupted cuddle time under the blanket.`;
                                                    }
                                                    setCurrentChallenge(chal);
                                                }, className: "px-3.5 py-1.5 rounded-lg text-xs font-black clay-btn-yellow text-slate-950 cursor-pointer", children: "Roll Challenge Dice!" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)("div", { className: "w-10 h-10 rounded-xl clay-surface flex items-center justify-center text-amber-400 font-mono font-black text-lg border border-amber-500/40", children: rolledDice[0] }), (0, jsx_runtime_1.jsx)("span", { className: "text-slate-400 font-bold", children: "+" }), (0, jsx_runtime_1.jsx)("div", { className: "w-10 h-10 rounded-xl clay-surface flex items-center justify-center text-cyan-400 font-mono font-black text-lg border border-cyan-500/40", children: rolledDice[1] }), (0, jsx_runtime_1.jsx)("span", { className: "text-slate-400 font-bold", children: "=" }), (0, jsx_runtime_1.jsx)("div", { className: "w-10 h-10 rounded-xl clay-btn-red flex items-center justify-center text-white font-mono font-black text-lg", children: rolledDice[0] + rolledDice[1] })] }), (0, jsx_runtime_1.jsx)("div", { className: "flex-1 text-xs text-slate-300", children: currentChallenge ? ((0, jsx_runtime_1.jsx)("p", { className: "font-semibold text-amber-300", children: currentChallenge })) : ((0, jsx_runtime_1.jsx)("p", { className: "text-slate-400 italic", children: "Roll the gold and cyan dice on the coffee table to trigger fun impromptu couple challenges, snacks, or dances!" })) })] })] })] })), activeStation === 'memory' && ((0, jsx_runtime_1.jsxs)("div", { className: "space-y-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsxs)("h3", { className: "type-title text-white flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)("span", { children: "\uD83D\uDCF8 Shared Polaroid Memory Wall" }), (0, jsx_runtime_1.jsx)("span", { className: "type-kicker text-rose-400 font-mono text-[10px]", children: "Visual Archives" })] }), (0, jsx_runtime_1.jsx)("p", { className: "type-meta text-slate-400", children: "Click any polaroid to flip, cycle memories, or start slideshow" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsxs)("button", { onClick: () => onOpenPolaroidWall?.(), className: "px-3.5 py-1.5 text-xs font-black clay-btn-yellow text-slate-950 flex items-center gap-1.5 cursor-pointer shadow-lg", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Camera, { size: 14 }), (0, jsx_runtime_1.jsx)("span", { children: "Open Full Polaroid Wall \u2192" })] }), (0, jsx_runtime_1.jsx)("button", { onClick: () => setIsAddingJoke(!isAddingJoke), className: "px-3 py-1.5 text-xs font-bold clay-btn-red text-white cursor-pointer", children: isAddingJoke ? 'Cancel' : '+ Pin Note' })] })] }), (0, jsx_runtime_1.jsx)("div", { className: "grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1", children: [
                                    { title: 'Midnight Cookie Raid', date: 'Nov 3', img: '/images/slappy_vibes_poster_1793954947574.jpg', rot: '-2deg', tape: '#f43f5e' },
                                    { title: 'Bed Peace Sunday', date: 'Oct 28', img: '/images/bed_peace_poster_1793954947404.jpg', rot: '2.5deg', tape: '#fbbf24' },
                                    { title: 'Nano Banana Heist', date: 'Oct 14', img: '/images/nano_banana_art_1793954946983.jpg', rot: '-1.5deg', tape: '#38bdf8' },
                                    { title: 'Sunset Balcony Smoke', date: 'Sep 22', img: '/images/slappy_vibes_poster_1793954947574.jpg', rot: '3deg', tape: '#a855f7' },
                                ].map((pol, pIdx) => ((0, jsx_runtime_1.jsxs)("div", { onClick: () => onOpenPolaroidWall?.(), className: "group relative bg-[#faf7f2] text-slate-900 p-2 pb-2.5 rounded-sm shadow-md border border-stone-300 hover:scale-105 transition-all cursor-pointer select-none", style: { transform: `rotate(${pol.rot})` }, children: [(0, jsx_runtime_1.jsx)("div", { className: "absolute -top-1.5 left-1/2 -translate-x-1/2 w-8 h-2.5 shadow-xs transform -rotate-1 pointer-events-none opacity-80", style: { backgroundColor: pol.tape } }), (0, jsx_runtime_1.jsxs)("div", { className: "w-full aspect-square bg-slate-900 rounded-2xs overflow-hidden mb-1.5 relative", children: [(0, jsx_runtime_1.jsx)("img", { src: pol.img, alt: pol.title, className: "w-full h-full object-cover" }), (0, jsx_runtime_1.jsx)("div", { className: "absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" })] }), (0, jsx_runtime_1.jsx)("div", { className: "truncate font-serif font-bold text-slate-900 text-[10px] leading-tight", children: pol.title }), (0, jsx_runtime_1.jsx)("div", { className: "flex items-center justify-between text-[9px] text-stone-500 font-serif italic mt-0.5", children: (0, jsx_runtime_1.jsx)("span", { children: pol.date }) })] }, pIdx))) }), isAddingJoke ? ((0, jsx_runtime_1.jsxs)("form", { onSubmit: handleAddInsideJoke, className: "clay-surface p-3 space-y-2", children: [(0, jsx_runtime_1.jsx)("input", { type: "text", required: true, value: newJokeTitle, onChange: (e) => setNewJokeTitle(e.target.value), placeholder: "Joke / Memory Title (e.g. Midnight Kitchen Raid)", className: "w-full clay-well px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none" }), (0, jsx_runtime_1.jsx)("textarea", { required: true, rows: 2, value: newJokeNote, onChange: (e) => setNewJokeNote(e.target.value), placeholder: "What happened? Tell the funny, loving story...", className: "w-full clay-well px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none" }), (0, jsx_runtime_1.jsx)("div", { className: "flex justify-end gap-2", children: (0, jsx_runtime_1.jsx)("button", { type: "submit", className: "px-4 py-1.5 text-xs font-bold clay-btn-red cursor-pointer", children: "Pin To 3D Wall" }) })] })) : ((0, jsx_runtime_1.jsx)("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-2.5", children: insideJokes.map((joke) => ((0, jsx_runtime_1.jsxs)("div", { className: "clay-surface p-3 flex flex-col justify-between", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("div", { className: "type-title text-white text-xs mb-1", children: joke.title }), (0, jsx_runtime_1.jsxs)("p", { className: "type-body text-slate-300 text-[11px] leading-relaxed mb-2", children: ["\"", joke.note, "\""] })] }), (0, jsx_runtime_1.jsx)("div", { className: "type-meta text-rose-400 border-t border-slate-800 pt-1", children: joke.author })] }, joke.id))) }))] })), activeStation === 'gaming' && ((0, jsx_runtime_1.jsxs)("div", { className: "space-y-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Gamepad2, { size: 18, className: "text-amber-400" }), (0, jsx_runtime_1.jsx)("h3", { className: "type-title text-white", children: "Cyber Arcade: Couple Games & Rhythm" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center gap-2", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => onOpenBeatGameModal?.(), "data-testid": "launch-beat-game-btn", className: "px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-mono font-black flex items-center gap-1.5 cursor-pointer shadow-lg", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Trophy, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: "Play Cosmic Beat Catcher" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-1 clay-well p-1 rounded-xl", children: [(0, jsx_runtime_1.jsx)("button", { onClick: () => setArcadeTab('who_said_that'), className: `px-2.5 py-1 text-xs font-bold rounded-lg cursor-pointer transition-all ${arcadeTab === 'who_said_that' ? 'clay-btn-yellow text-slate-950' : 'text-slate-400 hover:text-white'}`, children: "Who Said That?" }), (0, jsx_runtime_1.jsx)("button", { onClick: () => setArcadeTab('trivia'), className: `px-2.5 py-1 text-xs font-bold rounded-lg cursor-pointer transition-all ${arcadeTab === 'trivia' ? 'clay-btn-blue text-white' : 'text-slate-400 hover:text-white'}`, children: "Trivia" }), (0, jsx_runtime_1.jsx)("button", { onClick: () => setArcadeTab('truth_dare'), className: `px-2.5 py-1 text-xs font-bold rounded-lg cursor-pointer transition-all ${arcadeTab === 'truth_dare' ? 'clay-btn-red text-white' : 'text-slate-400 hover:text-white'}`, children: "Truth/Dare" })] })] })] }), arcadeTab === 'who_said_that' && ((0, jsx_runtime_1.jsxs)("div", { className: "clay-well p-3 border border-amber-500/20 space-y-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)("span", { className: "type-title text-amber-300 text-xs font-black", children: "ACTIVITY: WHO SAID THAT?" }), (0, jsx_runtime_1.jsxs)("span", { className: "text-[10px] text-slate-400 font-mono", children: ["Quote ", wstIndex + 1, " of ", gameLogic_1.WHO_SAID_THAT_QUOTES.length] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "text-xs font-mono font-bold text-amber-400", children: ["Couple Score: ", wstScore, " pts"] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "clay-surface p-3 text-center border border-amber-500/30", children: [(0, jsx_runtime_1.jsx)("p", { className: "type-title text-white text-sm sm:text-base italic leading-relaxed mb-1.5", children: gameLogic_1.WHO_SAID_THAT_QUOTES[wstIndex].quote }), (0, jsx_runtime_1.jsxs)("p", { className: "type-meta text-slate-400 text-[11px]", children: ["\uD83D\uDCCD Context: ", gameLogic_1.WHO_SAID_THAT_QUOTES[wstIndex].context, " \u00B7 (", gameLogic_1.WHO_SAID_THAT_QUOTES[wstIndex].dateStr, ")"] })] }), (0, jsx_runtime_1.jsx)("div", { className: "grid grid-cols-3 gap-2", children: ['Mr. Slappy', 'Mrs. Slappy', 'Both'].map((speaker) => {
                                            const isSelected = wstSelectedSpeaker === speaker;
                                            const isCorrect = speaker === gameLogic_1.WHO_SAID_THAT_QUOTES[wstIndex].speaker;
                                            let btnStyle = 'clay-surface text-white hover:border-amber-400';
                                            if (wstAnswered) {
                                                if (isCorrect) {
                                                    btnStyle = 'clay-btn-yellow text-slate-950 ring-2 ring-emerald-400 font-black';
                                                }
                                                else if (isSelected) {
                                                    btnStyle = 'clay-btn-red text-white';
                                                }
                                                else {
                                                    btnStyle = 'opacity-40 clay-surface text-slate-400';
                                                }
                                            }
                                            return ((0, jsx_runtime_1.jsxs)("button", { disabled: wstAnswered, onClick: () => {
                                                    setWstSelectedSpeaker(speaker);
                                                    setWstAnswered(true);
                                                    if (speaker === gameLogic_1.WHO_SAID_THAT_QUOTES[wstIndex].speaker) {
                                                        setWstScore((prev) => prev + 50);
                                                        audioEngine_1.audioEngine.playSfx('bell');
                                                        (0, canvas_confetti_1.default)({ particleCount: 40, spread: 60, origin: { y: 0.7 } });
                                                        onTriggerPetAnimation('celebrating');
                                                    }
                                                    else {
                                                        audioEngine_1.audioEngine.playSfx('laser');
                                                        onTriggerPetAnimation('confused');
                                                    }
                                                }, className: `p-2.5 rounded-xl text-center text-xs font-bold cursor-pointer transition-all ${btnStyle}`, children: [speaker === 'Mr. Slappy' && '🧢 ', speaker === 'Mrs. Slappy' && '👑 ', speaker === 'Both' && '⚡ ', (0, jsx_runtime_1.jsx)("span", { children: speaker })] }, speaker));
                                        }) }), wstAnswered && ((0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between pt-2 border-t border-slate-800 text-xs", children: [(0, jsx_runtime_1.jsxs)("div", { className: "text-slate-200", children: [(0, jsx_runtime_1.jsx)("span", { className: "font-bold text-amber-300", children: wstSelectedSpeaker === gameLogic_1.WHO_SAID_THAT_QUOTES[wstIndex].speaker ? '✅ Nailed it! ' : '❌ Plot Twist! ' }), (0, jsx_runtime_1.jsx)("span", { className: "text-[11px] text-slate-300", children: gameLogic_1.WHO_SAID_THAT_QUOTES[wstIndex].reactionNote })] }), (0, jsx_runtime_1.jsx)("button", { onClick: () => {
                                                    setWstSelectedSpeaker(null);
                                                    setWstAnswered(false);
                                                    setWstIndex((prev) => (prev + 1) % gameLogic_1.WHO_SAID_THAT_QUOTES.length);
                                                    audioEngine_1.audioEngine.playSfx('pop');
                                                }, className: "px-3.5 py-1.5 rounded-lg text-xs font-black clay-btn-yellow text-slate-950 cursor-pointer shrink-0 ml-2", children: "Next Quote \u2192" })] }))] })), arcadeTab === 'trivia' && ((0, jsx_runtime_1.jsxs)("div", { className: "clay-well p-3 space-y-2.5", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between", children: [(0, jsx_runtime_1.jsxs)("span", { className: "type-title text-white text-xs", children: ["Trivia Q ", triviaIndex + 1, " of ", gameLogic_1.PRESET_TRIVIA.length] }), (0, jsx_runtime_1.jsx)("span", { className: "type-kicker text-amber-400 uppercase font-mono", children: currentTrivia.category })] }), (0, jsx_runtime_1.jsx)("div", { className: "type-title text-white mb-2", children: currentTrivia.question }), (0, jsx_runtime_1.jsx)("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2", children: currentTrivia.options.map((opt, idx) => {
                                            let style = 'clay-surface text-slate-200 hover:border-slate-500';
                                            if (isAnswerSubmitted) {
                                                if (idx === currentTrivia.correctIndex)
                                                    style = 'clay-btn-blue text-white ring-2 ring-emerald-400';
                                                else if (idx === selectedOption)
                                                    style = 'clay-btn-red text-white';
                                            }
                                            return ((0, jsx_runtime_1.jsxs)("button", { onClick: () => handleSelectTriviaAnswer(idx), disabled: isAnswerSubmitted, className: `p-2.5 text-left text-xs font-bold transition-all cursor-pointer ${style}`, children: [(0, jsx_runtime_1.jsxs)("span", { className: "font-mono mr-1.5 opacity-70", children: ["[", String.fromCharCode(65 + idx), "]"] }), (0, jsx_runtime_1.jsx)("span", { children: opt })] }, idx));
                                        }) }), isAnswerSubmitted && ((0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between pt-2.5 mt-2 border-t border-slate-800", children: [(0, jsx_runtime_1.jsxs)("p", { className: "type-meta text-slate-300", children: ["\uD83D\uDCA1 ", currentTrivia.funFact] }), (0, jsx_runtime_1.jsx)("button", { onClick: handleNextTrivia, className: "px-4 py-1.5 text-xs font-black clay-btn-yellow text-slate-950 cursor-pointer", children: "Next Question \u2192" })] }))] })), arcadeTab === 'truth_dare' && ((0, jsx_runtime_1.jsxs)("div", { className: "clay-well p-3 space-y-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between", children: [(0, jsx_runtime_1.jsx)("span", { className: "type-title text-white text-xs", children: "Couples Truth or Dare" }), (0, jsx_runtime_1.jsx)("span", { className: `type-kicker uppercase font-mono px-2 py-0.5 rounded text-[10px] ${gameLogic_1.PRESET_TRUTH_OR_DARE[todIndex].intensity === 'spicy' ? 'bg-rose-950 text-rose-300' : 'bg-blue-950 text-blue-300'}`, children: gameLogic_1.PRESET_TRUTH_OR_DARE[todIndex].intensity })] }), (0, jsx_runtime_1.jsxs)("div", { className: "clay-surface p-3 text-center border border-slate-700", children: [(0, jsx_runtime_1.jsx)("div", { className: "text-[10px] uppercase font-bold text-amber-400 mb-1", children: gameLogic_1.PRESET_TRUTH_OR_DARE[todIndex].type === 'truth' ? '🔮 Truth' : '⚡ Dare' }), (0, jsx_runtime_1.jsxs)("p", { className: "type-body text-white font-medium text-xs sm:text-sm leading-relaxed", children: ["\"", gameLogic_1.PRESET_TRUTH_OR_DARE[todIndex].text, "\""] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between", children: [(0, jsx_runtime_1.jsx)("button", { onClick: () => {
                                                    audioEngine_1.audioEngine.playSfx('pop');
                                                    setTodIndex((prev) => (prev + 1) % gameLogic_1.PRESET_TRUTH_OR_DARE.length);
                                                }, className: "px-3.5 py-1.5 text-xs font-bold clay-btn-neutral text-slate-200 hover:text-white cursor-pointer", children: "Shuffle Card \uD83C\uDFB2" }), (0, jsx_runtime_1.jsx)("button", { onClick: () => {
                                                    audioEngine_1.audioEngine.playSfx('purr');
                                                    (0, canvas_confetti_1.default)({ particleCount: 35, spread: 50, origin: { y: 0.7 } });
                                                    onTriggerPetAnimation('celebrating');
                                                }, className: "px-4 py-1.5 text-xs font-black clay-btn-yellow text-slate-950 cursor-pointer", children: "Challenge Completed! \u2728" })] })] }))] })), activeStation === 'pet' && ((0, jsx_runtime_1.jsxs)("div", { className: "space-y-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "clay-well p-3 flex items-start gap-3", children: [(0, jsx_runtime_1.jsx)("div", { className: "w-10 h-10 rounded-xl clay-btn-blue flex items-center justify-center text-white shrink-0", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Smile, { size: 20 }) }), (0, jsx_runtime_1.jsxs)("div", { className: "flex-1", children: [(0, jsx_runtime_1.jsx)("div", { className: "type-kicker text-blue-400 mb-0.5", children: "Pixel Says:" }), (0, jsx_runtime_1.jsx)("p", { className: "type-body text-white font-medium text-xs leading-relaxed", children: isPetThinking ? 'Thinking of something witty...' : `"${petReply}"` })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center gap-2", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => onOpenLiveVoiceModal?.(), "data-testid": "launch-live-voice-btn", className: "px-3.5 py-1.5 text-xs font-mono font-black bg-cyan-400 hover:bg-cyan-300 text-slate-950 rounded-lg flex items-center gap-1.5 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Mic, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: "Live Voice Call" })] }), (0, jsx_runtime_1.jsxs)("button", { onClick: () => handlePetAction('pet'), className: "px-3 py-1.5 text-xs font-bold clay-btn-red text-white flex items-center gap-1.5 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Heart, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: "Pet Pixel" })] }), (0, jsx_runtime_1.jsxs)("button", { onClick: () => handlePetAction('snack'), className: "px-3 py-1.5 text-xs font-bold clay-btn-yellow text-slate-950 flex items-center gap-1.5 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Cookie, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: "Give Fridge Snack" })] }), (0, jsx_runtime_1.jsxs)("button", { onClick: () => handlePetAction('dance'), className: "px-3 py-1.5 text-xs font-bold clay-btn-blue text-white flex items-center gap-1.5 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Zap, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: "Dance Off" })] }), (0, jsx_runtime_1.jsxs)("button", { onClick: () => handlePetAction('roast'), className: "px-3 py-1.5 text-xs font-bold clay-btn-neutral text-rose-300 hover:text-white flex items-center gap-1.5 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Flame, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: "Slappy Couple Roast" })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)("input", { type: "text", value: petChatText, onChange: (e) => setPetChatText(e.target.value), onKeyDown: (e) => e.key === 'Enter' && handleSendPetTalk(), placeholder: "Talk to Pixel in-world... (e.g. 'What snack should we eat?' or 'Play some Jhen\u00E9 Aiko')", className: "flex-1 clay-well px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none" }), (0, jsx_runtime_1.jsxs)("button", { onClick: handleSendPetTalk, disabled: !petChatText.trim() || isPetThinking, className: "px-4 py-2 text-xs font-bold clay-btn-blue text-white flex items-center gap-1.5 cursor-pointer disabled:opacity-50", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Send, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: "Talk" })] })] })] })), activeStation === 'poems' && ((0, jsx_runtime_1.jsxs)("div", { className: "space-y-2.5", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("h3", { className: "type-title text-white", children: "Poetry & Verse Bookshelf" }), (0, jsx_runtime_1.jsx)("p", { className: "type-meta text-slate-400", children: "Curated anthology, handwritten stanzas & collaborative verse co-writing" })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => onOpenPoemsModal?.(), className: "px-4 py-2 text-xs font-mono font-black clay-btn-yellow text-slate-950 flex items-center gap-1.5 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.BookOpen, { size: 14 }), (0, jsx_runtime_1.jsx)("span", { children: "Open Poems Collection \u2192" })] })] }), (0, jsx_runtime_1.jsx)("div", { className: "p-3 clay-surface text-amber-100 text-xs italic font-serif leading-relaxed border border-amber-500/20", children: "\u201CSunlight spills across the balcony rail, coffee steam curls where acoustic chords sail. Up here in Bed Peace every second will last.\u201D" })] })), (activeStation === 'balcony' || activeStation === 'atlas') && ((0, jsx_runtime_1.jsxs)("div", { className: "space-y-2.5", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("h3", { className: "type-title text-white", children: "Starlit Balcony & Couple World Atlas" }), (0, jsx_runtime_1.jsx)("p", { className: "type-meta text-slate-400", children: "Pin unforgettable date coordinates, explore routes & search local date spots" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => onOpenAtlasModal?.(), className: "px-4 py-2 text-xs font-mono font-black bg-cyan-400 hover:bg-cyan-300 text-slate-950 rounded-xl flex items-center gap-1.5 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Compass, { size: 14 }), (0, jsx_runtime_1.jsx)("span", { children: "Open Interactive Atlas \u2192" })] }), (0, jsx_runtime_1.jsx)("button", { onClick: () => {
                                                    audioEngine_1.audioEngine.playSfx('portal');
                                                    onSetLoftMode('late_night');
                                                }, className: "px-3 py-2 text-xs font-bold clay-btn-blue text-white cursor-pointer", children: "Late Night Mode" })] })] }), (0, jsx_runtime_1.jsx)("div", { className: "p-3 clay-surface text-slate-100 text-xs italic font-serif leading-relaxed", children: "\"For Mr. & Mrs. Slappy: When the world outside gets loud, this balcony, our cozy bed, and our universe will always be safe and warm.\"" })] })), activeStation === 'overview' && ((0, jsx_runtime_1.jsxs)("div", { className: "flex flex-col sm:flex-row items-center justify-between gap-3", children: [(0, jsx_runtime_1.jsx)("div", { className: "flex items-center gap-3", children: (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2 bg-black/50 px-2.5 py-1.5 rounded-lg border border-cyan-500/30", children: [(0, jsx_runtime_1.jsx)("button", { onClick: onToggleMusic, className: "w-8 h-8 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 flex items-center justify-center cursor-pointer shrink-0 shadow-[0_0_10px_rgba(251,191,36,0.5)] transition-transform active:scale-95", title: isPlayingMusic ? 'Pause audio' : 'Play audio', children: isPlayingMusic ? (0, jsx_runtime_1.jsx)(lucide_react_1.Pause, { size: 14, className: "fill-current" }) : (0, jsx_runtime_1.jsx)(lucide_react_1.Play, { size: 14, className: "fill-current ml-0.5" }) }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("div", { className: "text-[11px] font-mono font-bold text-white truncate max-w-[140px] sm:max-w-[190px]", children: currentTrack.title }), (0, jsx_runtime_1.jsx)("div", { className: "text-[9px] font-mono text-cyan-400", children: "Click 3D stations or open tools" })] })] }) }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-1.5 flex-wrap justify-center", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => onOpenPoemsModal?.(), "data-testid": "dock-open-poems", className: "px-2.5 py-1 text-[10px] font-mono font-bold text-amber-200 game-rocker-btn flex items-center gap-1 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.BookOpen, { size: 11, className: "text-amber-400" }), (0, jsx_runtime_1.jsx)("span", { children: "POEMS" })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => onOpenPolaroidWall?.(), "data-testid": "dock-open-polaroids", className: "px-2.5 py-1 text-[10px] font-mono font-bold text-rose-200 game-rocker-btn flex items-center gap-1 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Camera, { size: 11, className: "text-rose-400" }), (0, jsx_runtime_1.jsx)("span", { children: "POLAROIDS" })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => onOpenAtlasModal?.(), "data-testid": "dock-open-atlas", className: "px-2.5 py-1 text-[10px] font-mono font-bold text-cyan-200 game-rocker-btn flex items-center gap-1 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Compass, { size: 11, className: "text-cyan-400" }), (0, jsx_runtime_1.jsx)("span", { children: "ATLAS" })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => onOpenBeatGameModal?.(), "data-testid": "dock-open-arcade", className: "px-2.5 py-1 text-[10px] font-mono font-bold text-slate-200 game-rocker-btn flex items-center gap-1 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Gamepad2, { size: 11, className: "text-amber-400" }), (0, jsx_runtime_1.jsx)("span", { children: "BEAT GAME" })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => onOpenLiveVoiceModal?.(), "data-testid": "dock-open-voice", className: "px-2.5 py-1 text-[10px] font-mono font-bold text-emerald-200 game-rocker-btn flex items-center gap-1 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Mic, { size: 11, className: "text-emerald-400" }), (0, jsx_runtime_1.jsx)("span", { children: "VOICE" })] }), (0, jsx_runtime_1.jsx)("button", { onClick: onTriggerChaos, className: "px-3 py-1 text-[10px] font-mono font-black text-white bg-rose-600 hover:bg-rose-500 rounded border border-rose-400 shadow-[0_0_12px_rgba(244,63,94,0.6)] cursor-pointer active:scale-95 transition-all", children: "CHAOS!" })] })] }))] })] }));
};
exports.WorldStationDock = WorldStationDock;
