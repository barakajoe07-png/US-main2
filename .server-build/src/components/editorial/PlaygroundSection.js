"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlaygroundSection = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const lucide_react_1 = require("lucide-react");
const canvas_confetti_1 = __importDefault(require("canvas-confetti"));
const slappyArcade_1 = require("../../utils/slappyArcade");
const editorialMedia_1 = require("../../utils/editorialMedia");
const UserIdentityContext_1 = require("../../context/UserIdentityContext");
const PlaygroundSection = ({ onPlayTrack }) => {
    const { identity } = (0, UserIdentityContext_1.useUserIdentity)();
    const [activeTab, setActiveTab] = (0, react_1.useState)('arcade');
    const [isAiCardLoading, setIsAiCardLoading] = (0, react_1.useState)(false);
    const [isAiRandomLoading, setIsAiRandomLoading] = (0, react_1.useState)(false);
    const [aiRoast, setAiRoast] = (0, react_1.useState)(null);
    const [isRoastLoading, setIsRoastLoading] = (0, react_1.useState)(false);
    // =========================================================================
    // ARCADE STATE
    // =========================================================================
    const [arcadeGame, setArcadeGame] = (0, react_1.useState)('quiz');
    // Quiz state
    const [quizIndex, setQuizIndex] = (0, react_1.useState)(0);
    const [quizScore, setQuizScore] = (0, react_1.useState)(0);
    const [selectedOption, setSelectedOption] = (0, react_1.useState)(null);
    const [isQuizFinished, setIsQuizFinished] = (0, react_1.useState)(false);
    // Who Said That state
    const [wstIndex, setWstIndex] = (0, react_1.useState)(0);
    const [wstScore, setWstScore] = (0, react_1.useState)(0);
    const [wstAnswered, setWstAnswered] = (0, react_1.useState)(null);
    // Truth or Dare state
    const [activeCard, setActiveCard] = (0, react_1.useState)(slappyArcade_1.TRUTH_OR_DARE_CARDS[0]);
    const [isCardFlipped, setIsCardFlipped] = (0, react_1.useState)(false);
    // Memory Flip Game state
    const flipCards = [
        { id: 'c1', pairId: 'a', img: editorialMedia_1.EDITORIAL_PHOTOS.sundayEmbrace },
        { id: 'c2', pairId: 'b', img: editorialMedia_1.EDITORIAL_PHOTOS.coffeeHands },
        { id: 'c3', pairId: 'c', img: editorialMedia_1.EDITORIAL_PHOTOS.oceanSunset },
        { id: 'c4', pairId: 'a', img: editorialMedia_1.EDITORIAL_PHOTOS.sundayEmbrace },
        { id: 'c5', pairId: 'b', img: editorialMedia_1.EDITORIAL_PHOTOS.coffeeHands },
        { id: 'c6', pairId: 'c', img: editorialMedia_1.EDITORIAL_PHOTOS.oceanSunset },
    ];
    const [flippedCards, setFlippedCards] = (0, react_1.useState)([]);
    const [matchedPairs, setMatchedPairs] = (0, react_1.useState)([]);
    // =========================================================================
    // MOOD OF THE DAY STATE
    // =========================================================================
    const [hisMood, setHisMood] = (0, react_1.useState)('chill');
    const [herMood, setHerMood] = (0, react_1.useState)('bed_peace');
    const [isVibeRevealed, setIsVibeRevealed] = (0, react_1.useState)(false);
    // =========================================================================
    // RANDOMIZER STATE
    // =========================================================================
    const [randomItem, setRandomItem] = (0, react_1.useState)(slappyArcade_1.RANDOMIZER_ITEMS[0]);
    const [isRolling, setIsRolling] = (0, react_1.useState)(false);
    // Quiz Answer Handler
    const handleAnswerQuiz = (optIdx) => {
        if (selectedOption !== null)
            return;
        setSelectedOption(optIdx);
        const q = slappyArcade_1.QUIZ_QUESTIONS[quizIndex];
        if (optIdx === q.correctIndex) {
            setQuizScore((prev) => prev + 1);
            (0, canvas_confetti_1.default)({ particleCount: 20, spread: 40, colors: ['#D9F944', '#1F1B18'] });
        }
    };
    const handleNextQuiz = () => {
        setSelectedOption(null);
        if (quizIndex < slappyArcade_1.QUIZ_QUESTIONS.length - 1) {
            setQuizIndex((prev) => prev + 1);
        }
        else {
            setIsQuizFinished(true);
            (0, canvas_confetti_1.default)({ particleCount: 50, spread: 70, colors: ['#D9F944', '#7D3C46', '#FAF7F2'] });
        }
    };
    const handleResetQuiz = () => {
        setQuizIndex(0);
        setQuizScore(0);
        setSelectedOption(null);
        setIsQuizFinished(false);
    };
    // Who Said That Handler
    const handleAnswerWst = (guess) => {
        if (wstAnswered !== null)
            return;
        setWstAnswered(guess);
        const q = slappyArcade_1.WHO_SAID_THAT_QUESTIONS[wstIndex];
        if (guess === q.attributedTo) {
            setWstScore((prev) => prev + 1);
            (0, canvas_confetti_1.default)({ particleCount: 20, spread: 40, colors: ['#7D3C46', '#D9F944'] });
        }
    };
    const handleNextWst = () => {
        setWstAnswered(null);
        if (wstIndex < slappyArcade_1.WHO_SAID_THAT_QUESTIONS.length - 1) {
            setWstIndex((prev) => prev + 1);
        }
        else {
            setWstIndex(0);
        }
    };
    // Truth or Dare draw
    const handleDrawCard = () => {
        setIsCardFlipped(false);
        setTimeout(() => {
            const nextIdx = Math.floor(Math.random() * slappyArcade_1.TRUTH_OR_DARE_CARDS.length);
            setActiveCard(slappyArcade_1.TRUTH_OR_DARE_CARDS[nextIdx]);
            setIsCardFlipped(true);
            (0, canvas_confetti_1.default)({ particleCount: 15, spread: 35 });
        }, 200);
    };
    // Memory card click
    const handleCardClick = (card) => {
        if (flippedCards.length === 2 || flippedCards.includes(card.id) || matchedPairs.includes(card.pairId)) {
            return;
        }
        const newFlipped = [...flippedCards, card.id];
        setFlippedCards(newFlipped);
        if (newFlipped.length === 2) {
            const first = flipCards.find((c) => c.id === newFlipped[0]);
            const second = flipCards.find((c) => c.id === newFlipped[1]);
            if (first && second && first.pairId === second.pairId) {
                setMatchedPairs((prev) => [...prev, first.pairId]);
                setFlippedCards([]);
                (0, canvas_confetti_1.default)({ particleCount: 25, spread: 50 });
            }
            else {
                setTimeout(() => setFlippedCards([]), 900);
            }
        }
    };
    // Randomizer Roll
    const handleRollRandomizer = () => {
        setIsRolling(true);
        setTimeout(() => {
            const nextIdx = Math.floor(Math.random() * slappyArcade_1.RANDOMIZER_ITEMS.length);
            setRandomItem(slappyArcade_1.RANDOMIZER_ITEMS[nextIdx]);
            setIsRolling(false);
            (0, canvas_confetti_1.default)({ particleCount: 30, spread: 60, colors: ['#D9F944', '#1F1B18'] });
        }, 450);
    };
    // Reveal Mood Vibe
    const handleRevealVibe = () => {
        setIsVibeRevealed(true);
        (0, canvas_confetti_1.default)({ particleCount: 45, spread: 65, colors: ['#7D3C46', '#D9F944', '#958BB6'] });
    };
    const combinedVibe = (0, slappyArcade_1.computeCombinedVibe)(hisMood, herMood);
    return ((0, jsx_runtime_1.jsx)("div", { className: "min-h-screen w-full max-w-full overflow-x-hidden bg-[#F3EFE6] text-[#141413] py-6 sm:py-10", children: (0, jsx_runtime_1.jsxs)("div", { className: "max-w-7xl mx-auto px-3 sm:px-6 lg:px-10 space-y-10", children: [(0, jsx_runtime_1.jsxs)("div", { className: "border-b-2 border-[#141413] pb-6 flex flex-col md:flex-row md:items-end justify-between gap-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "space-y-2", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center gap-3", children: [(0, jsx_runtime_1.jsx)("span", { className: "text-[10px] font-mono tracking-widest uppercase px-2.5 py-0.5 rounded-full bg-[#141413] text-[#D9F044] font-bold", children: "VOLUME 06 // THE PLAYGROUND" }), (0, jsx_runtime_1.jsx)("span", { className: "text-[10px] font-mono text-[#A84735] tracking-widest uppercase font-bold", children: "TEAR-OUT ZINE & ARCADE FOR TWO" })] }), (0, jsx_runtime_1.jsx)("h1", { className: "font-display text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-[#141413] leading-[0.92]", children: "The Slappy Playground" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center bg-[#FAF7F2] p-1 border border-[#141413]", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setActiveTab('arcade'), className: `px-3.5 py-2 text-xs font-mono font-bold flex items-center gap-1.5 pressable cursor-pointer ${activeTab === 'arcade'
                                        ? 'bg-[#141413] text-[#D9F044]'
                                        : 'text-[#4A423D] hover:text-[#141413] hover:bg-[#EFE9DA]'}`, children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Gamepad2, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: "Slappy Arcade" })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setActiveTab('mood'), className: `px-3.5 py-2 text-xs font-mono font-bold flex items-center gap-1.5 pressable cursor-pointer ${activeTab === 'mood'
                                        ? 'bg-[#141413] text-[#D9F044]'
                                        : 'text-[#4A423D] hover:text-[#141413] hover:bg-[#EFE9DA]'}`, children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Sparkles, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: "Mood of the Day" })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setActiveTab('randomizer'), className: `px-3.5 py-2 text-xs font-mono font-bold flex items-center gap-1.5 pressable cursor-pointer ${activeTab === 'randomizer'
                                        ? 'bg-[#141413] text-[#D9F044]'
                                        : 'text-[#4A423D] hover:text-[#141413] hover:bg-[#EFE9DA]'}`, children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Dice5, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: "The Randomizer" })] })] })] }), activeTab === 'arcade' && ((0, jsx_runtime_1.jsxs)("div", { className: "space-y-8", children: [(0, jsx_runtime_1.jsx)("div", { className: "flex flex-wrap items-center gap-2 border-b border-[#141413]/25 pb-4 text-xs font-mono", children: [
                                { id: 'quiz', label: 'Who Knows Who Better?' },
                                { id: 'who_said', label: 'Who Said That?' },
                                { id: 'truth_dare', label: 'Truth or Dare' },
                                { id: 'memory_flip', label: 'Memory Flip Match' },
                            ].map((g) => ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setArcadeGame(g.id), className: `px-3.5 py-2 border pressable cursor-pointer font-bold ${arcadeGame === g.id
                                    ? 'bg-[#141413] text-[#D9F044] border-[#141413]'
                                    : 'bg-[#FAF7F2] text-[#33312B] border-[#141413]/35 hover:border-[#141413]'}`, children: g.label }, g.id))) }), arcadeGame === 'quiz' && ((0, jsx_runtime_1.jsxs)("div", { className: "max-w-2xl mx-auto p-6 sm:p-10 bg-[#FAF6E8] border-2 border-[#171714] border-dashed shadow-2xl space-y-6 text-[#171714] relative", children: [(0, jsx_runtime_1.jsx)("div", { className: "text-[9px] font-mono uppercase tracking-[0.22em] text-[#D94C36] font-bold", children: "\u2702 TEAR OUT & CIRCLE WITH SHARPIE // ISSUE QUIZ" }), !isQuizFinished ? ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between text-xs font-mono text-[#77766f] border-b border-[#171714] pb-3", children: [(0, jsx_runtime_1.jsxs)("span", { children: ["QUESTION ", quizIndex + 1, " OF ", slappyArcade_1.QUIZ_QUESTIONS.length] }), (0, jsx_runtime_1.jsxs)("span", { className: "font-bold text-[#D94C36]", children: ["SCORE: ", quizScore] })] }), (0, jsx_runtime_1.jsx)("h3", { className: "font-display text-2xl sm:text-3xl font-black leading-snug ink-bleed", children: slappyArcade_1.QUIZ_QUESTIONS[quizIndex].question }), (0, jsx_runtime_1.jsx)("div", { className: "space-y-3 pt-2", children: slappyArcade_1.QUIZ_QUESTIONS[quizIndex].options.map((opt, idx) => {
                                                const isChosen = selectedOption === idx;
                                                const isCorrect = idx === slappyArcade_1.QUIZ_QUESTIONS[quizIndex].correctIndex;
                                                let btnStyle = 'bg-white/80 border-[#171714] text-[#171714] hover:bg-[#D9F044]/25';
                                                if (selectedOption !== null) {
                                                    if (isCorrect) {
                                                        btnStyle = 'bg-[#D9F044]/35 border-[#171714] text-[#171714] font-bold';
                                                    }
                                                    else if (isChosen) {
                                                        btnStyle = 'bg-[#D94C36]/15 border-[#D94C36] text-[#8E3542]';
                                                    }
                                                }
                                                return ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => handleAnswerQuiz(idx), disabled: selectedOption !== null, className: `relative w-full text-left p-4 border text-sm font-serif pressable cursor-pointer flex items-center justify-between overflow-visible ${btnStyle}`, children: [(0, jsx_runtime_1.jsxs)("span", { className: "relative z-10 flex items-center gap-3", children: [(0, jsx_runtime_1.jsx)("span", { className: "font-mono text-xs font-bold border border-[#171714] w-6 h-6 flex items-center justify-center shrink-0", children: String.fromCharCode(65 + idx) }), (0, jsx_runtime_1.jsx)("span", { children: opt })] }), isChosen && ((0, jsx_runtime_1.jsx)("svg", { "aria-hidden": "true", viewBox: "0 0 240 44", preserveAspectRatio: "none", className: "pointer-events-none absolute -inset-1 w-[calc(100%+8px)] h-[calc(100%+8px)] z-20", children: (0, jsx_runtime_1.jsx)("ellipse", { cx: "120", cy: "22", rx: "116", ry: "18", fill: "none", stroke: "#D94C36", strokeWidth: "2.8", strokeLinecap: "round", className: "animate-sharpie" }) })), selectedOption !== null && isCorrect && (0, jsx_runtime_1.jsx)(lucide_react_1.CheckCircle2, { size: 16, className: "relative z-10" })] }, idx));
                                            }) }), selectedOption !== null && ((0, jsx_runtime_1.jsxs)("div", { className: "p-4 bg-[#EAE4F8]/70 border border-[#141413] text-xs font-mono text-[#33312B] space-y-1", children: [(0, jsx_runtime_1.jsx)("div", { className: "font-bold text-[#6D6385]", children: "VERDICT & LORE" }), (0, jsx_runtime_1.jsx)("p", { children: slappyArcade_1.QUIZ_QUESTIONS[quizIndex].explanation })] })), (0, jsx_runtime_1.jsx)("div", { className: "pt-4 flex justify-end", children: selectedOption !== null && ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: handleNextQuiz, className: "px-6 py-2.5 bg-[#141413] text-[#D9F044] hover:bg-[#8E3542] hover:text-white border border-[#141413] text-xs font-mono font-bold pressable cursor-pointer", children: quizIndex < slappyArcade_1.QUIZ_QUESTIONS.length - 1 ? 'Next Question →' : 'View Final Verdict' })) })] })) : ((0, jsx_runtime_1.jsxs)("div", { className: "text-center py-6 space-y-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "w-16 h-16 rounded-full bg-[#D9F044] text-[#141413] border-2 border-[#141413] mx-auto flex items-center justify-center font-display text-2xl font-bold shadow-lg", children: [quizScore, "/", slappyArcade_1.QUIZ_QUESTIONS.length] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-2", children: [(0, jsx_runtime_1.jsx)("h3", { className: "font-display text-3xl font-bold", children: quizScore >= 3 ? 'Supreme Soulmate Frequency!' : 'Needs An Emergency Burger Date!' }), (0, jsx_runtime_1.jsx)("p", { className: "text-sm text-[#5C534D] max-w-md mx-auto", children: quizScore >= 3
                                                        ? 'You two know each other down to the exact late-night snack choices and aux cord habits.'
                                                        : 'A few wrong guesses detected! Punishment: You owe your partner head scratches and ice cream.' })] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: handleResetQuiz, className: "px-6 py-2.5 bg-[#141413] text-white text-xs font-mono font-bold hover:bg-[#8E3542] border border-[#141413] pressable cursor-pointer", children: "Play Again" })] }))] })), arcadeGame === 'who_said' && ((0, jsx_runtime_1.jsxs)("div", { className: "max-w-xl mx-auto p-6 sm:p-10 bg-[#FAF7F2] border-2 border-[#141413] shadow-xl space-y-6 text-[#141413]", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between text-xs font-mono text-[#827C70] border-b border-[#141413]/25 pb-3", children: [(0, jsx_runtime_1.jsxs)("span", { children: ["QUOTE ATTRIBUTION // #", wstIndex + 1] }), (0, jsx_runtime_1.jsxs)("span", { className: "font-bold text-[#A84735]", children: ["SCORE: ", wstScore] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "py-2 text-center space-y-3", children: [(0, jsx_runtime_1.jsx)("div", { className: "font-serif text-2xl sm:text-3xl font-bold leading-snug", children: slappyArcade_1.WHO_SAID_THAT_QUESTIONS[wstIndex].quote }), (0, jsx_runtime_1.jsxs)("div", { className: "text-xs font-mono text-[#827C70] italic", children: ["Context: ", slappyArcade_1.WHO_SAID_THAT_QUESTIONS[wstIndex].context] })] }), (0, jsx_runtime_1.jsx)("div", { className: "grid grid-cols-3 gap-3 pt-2", children: ['Mr. Slappy', 'Mrs. Slappy', 'Both'].map((opt) => {
                                        const isChosen = wstAnswered === opt;
                                        const isCorrect = opt === slappyArcade_1.WHO_SAID_THAT_QUESTIONS[wstIndex].attributedTo;
                                        let style = 'bg-white border-[#141413]/35 hover:border-[#141413]';
                                        if (wstAnswered !== null) {
                                            if (isCorrect)
                                                style = 'bg-[#D9F044]/40 border-[#141413] text-[#141413] font-bold';
                                            else if (isChosen)
                                                style = 'bg-[#D94C36]/15 border-[#D94C36] text-[#B91C1C]';
                                        }
                                        return ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => handleAnswerWst(opt), disabled: wstAnswered !== null, className: `p-3 border text-xs font-mono pressable cursor-pointer ${style}`, children: opt }, opt));
                                    }) }), wstAnswered !== null && ((0, jsx_runtime_1.jsx)("div", { className: "pt-4 flex justify-end", children: (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: handleNextWst, className: "px-5 py-2.5 bg-[#141413] text-white text-xs font-mono font-bold hover:bg-[#8E3542] border border-[#141413] pressable cursor-pointer", children: "Next Quote \u2192" }) }))] })), arcadeGame === 'truth_dare' && ((0, jsx_runtime_1.jsxs)("div", { className: "max-w-md mx-auto text-center space-y-6", children: [(0, jsx_runtime_1.jsxs)("div", { onClick: handleDrawCard, className: "p-8 sm:p-12 bg-[#141413] text-[#F3EFE6] border-2 border-[#141413] shadow-2xl space-y-6 cursor-pointer hover:border-[#D9F044] pressable group min-h-[300px] flex flex-col justify-between", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between text-xs font-mono", children: [(0, jsx_runtime_1.jsxs)("span", { className: "uppercase text-[#D9F044] font-bold", children: [activeCard.type, " CARD"] }), (0, jsx_runtime_1.jsx)("span", { className: "text-white/55 uppercase", children: activeCard.intensity })] }), (0, jsx_runtime_1.jsx)("div", { className: "my-auto font-display text-2xl sm:text-3xl font-bold leading-snug", children: activeCard.text }), (0, jsx_runtime_1.jsx)("div", { className: "pt-4 border-t border-white/15 text-[10px] font-mono text-white/45 uppercase tracking-widest", children: "SLAPPY ARCADE" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-center gap-3 flex-wrap", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: handleDrawCard, className: "px-5 py-2.5 rounded-full bg-[#141413] hover:bg-[#33312B] text-white font-mono text-xs font-bold pressable shadow-md cursor-pointer", children: "Draw Card" }), (0, jsx_runtime_1.jsxs)("button", { type: "button", disabled: isAiCardLoading, onClick: async () => {
                                                setIsAiCardLoading(true);
                                                try {
                                                    const r = await fetch('/api/games/generate', {
                                                        method: 'POST',
                                                        headers: { 'Content-Type': 'application/json' },
                                                        body: JSON.stringify({ type: 'truth_dare', userRole: identity }),
                                                    });
                                                    const data = await r.json();
                                                    const parsed = typeof data.result === 'string' ? JSON.parse(data.result) : data.result;
                                                    if (parsed?.text) {
                                                        setActiveCard({
                                                            id: `ai_${Date.now()}`,
                                                            type: String(parsed.type).toLowerCase() === 'truth' ? 'truth' : 'dare',
                                                            text: parsed.text,
                                                            intensity: parsed.intensity || 'spicy',
                                                        });
                                                        (0, canvas_confetti_1.default)({ particleCount: 25, spread: 50, colors: ['#D9F944', '#8E3542'] });
                                                    }
                                                }
                                                catch { }
                                                setIsAiCardLoading(false);
                                            }, className: "px-5 py-2.5 rounded-full bg-[#D9F044] hover:bg-white text-[#141413] border border-[#141413] font-mono text-xs font-bold pressable shadow-md cursor-pointer flex items-center gap-1.5", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Sparkles, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: isAiCardLoading ? 'CONJURING...' : 'AI TRUTH OR DARE' })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", disabled: isRoastLoading, onClick: async () => {
                                                setIsRoastLoading(true);
                                                try {
                                                    const r = await fetch('/api/games/generate', {
                                                        method: 'POST',
                                                        headers: { 'Content-Type': 'application/json' },
                                                        body: JSON.stringify({ type: 'roast', userRole: identity }),
                                                    });
                                                    const data = await r.json();
                                                    if (data.result)
                                                        setAiRoast(String(data.result));
                                                }
                                                catch { }
                                                setIsRoastLoading(false);
                                            }, className: "px-5 py-2.5 rounded-full bg-[#8E3542] hover:bg-[#6c2832] text-white font-mono text-xs font-bold pressable shadow-md cursor-pointer flex items-center gap-1.5", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Flame, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: isRoastLoading ? '...' : 'AI ROAST' })] })] }), aiRoast && ((0, jsx_runtime_1.jsxs)("div", { className: "p-4 bg-[#FAF7F2] border border-[#141413] text-sm font-serif italic text-[#141413] shadow-sm", children: ["\u201C", aiRoast, "\u201D"] }))] })), arcadeGame === 'memory_flip' && ((0, jsx_runtime_1.jsxs)("div", { className: "max-w-xl mx-auto space-y-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between text-xs font-mono text-[#827C70]", children: [(0, jsx_runtime_1.jsxs)("span", { children: ["MATCH THE COUPLE MOMENTS (", matchedPairs.length, "/3)"] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => {
                                                setFlippedCards([]);
                                                setMatchedPairs([]);
                                            }, className: "text-[#A84735] font-bold hover:underline cursor-pointer", children: "Reset Grid" })] }), (0, jsx_runtime_1.jsx)("div", { className: "grid grid-cols-3 gap-4", children: flipCards.map((card) => {
                                        const isFlipped = flippedCards.includes(card.id) || matchedPairs.includes(card.pairId);
                                        return ((0, jsx_runtime_1.jsx)("div", { onClick: () => handleCardClick(card), className: `aspect-square overflow-hidden border-2 pressable cursor-pointer shadow-sm ${isFlipped
                                                ? 'border-[#2E6648] bg-white'
                                                : 'border-[#141413] bg-[#141413] hover:border-[#D9F044]'}`, children: isFlipped ? ((0, jsx_runtime_1.jsx)("img", { src: card.img, alt: "memory", className: "w-full h-full object-cover" })) : ((0, jsx_runtime_1.jsx)("div", { className: "w-full h-full flex items-center justify-center text-[#D9F044]", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Sparkles, { size: 20 }) })) }, card.id));
                                    }) })] }))] })), activeTab === 'mood' && ((0, jsx_runtime_1.jsxs)("div", { className: "space-y-8", children: [(0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-8", children: [(0, jsx_runtime_1.jsxs)("div", { className: "p-6 bg-[#FAF7F2] border-2 border-[#141413] shadow-sm space-y-4", children: [(0, jsx_runtime_1.jsx)("div", { className: "flex items-center justify-between text-xs font-mono text-[#827C70] border-b border-[#141413]/20 pb-2", children: (0, jsx_runtime_1.jsx)("span", { className: "font-bold text-[#141413]", children: "MR. SLAPPY'S MOOD" }) }), (0, jsx_runtime_1.jsx)("div", { className: "space-y-2", children: slappyArcade_1.HIS_MOODS.map((m) => ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setHisMood(m.id), className: `w-full text-left p-3 border text-xs pressable cursor-pointer flex items-center justify-between ${hisMood === m.id
                                                    ? 'bg-[#141413] text-white border-[#141413]'
                                                    : 'bg-white text-[#141413] border-[#141413]/25 hover:border-[#141413]'}`, children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-3", children: [(0, jsx_runtime_1.jsx)("span", { className: "text-xl", children: m.emoji }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("div", { className: "font-bold font-sans", children: m.label }), (0, jsx_runtime_1.jsx)("div", { className: `text-[10px] ${hisMood === m.id ? 'text-white/70' : 'text-[#827C70]'}`, children: m.tone })] })] }), hisMood === m.id && (0, jsx_runtime_1.jsx)(lucide_react_1.CheckCircle2, { size: 16, className: "text-[#D9F044]" })] }, m.id))) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "p-6 bg-[#FAF7F2] border-2 border-[#141413] shadow-sm space-y-4", children: [(0, jsx_runtime_1.jsx)("div", { className: "flex items-center justify-between text-xs font-mono text-[#827C70] border-b border-[#141413]/20 pb-2", children: (0, jsx_runtime_1.jsx)("span", { className: "font-bold text-[#141413]", children: "MRS. SLAPPY'S MOOD" }) }), (0, jsx_runtime_1.jsx)("div", { className: "space-y-2", children: slappyArcade_1.HER_MOODS.map((m) => ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setHerMood(m.id), className: `w-full text-left p-3 border text-xs pressable cursor-pointer flex items-center justify-between ${herMood === m.id
                                                    ? 'bg-[#8E3542] text-white border-[#8E3542]'
                                                    : 'bg-white text-[#141413] border-[#141413]/25 hover:border-[#8E3542]'}`, children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-3", children: [(0, jsx_runtime_1.jsx)("span", { className: "text-xl", children: m.emoji }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("div", { className: "font-bold font-sans", children: m.label }), (0, jsx_runtime_1.jsx)("div", { className: `text-[10px] ${herMood === m.id ? 'text-white/70' : 'text-[#827C70]'}`, children: m.tone })] })] }), herMood === m.id && (0, jsx_runtime_1.jsx)(lucide_react_1.CheckCircle2, { size: 16, className: "text-white" })] }, m.id))) })] })] }), (0, jsx_runtime_1.jsx)("div", { className: "text-center pt-2", children: (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: handleRevealVibe, className: "px-8 py-3 rounded-full bg-[#D9F044] text-[#141413] border border-[#141413] font-mono text-sm font-bold hover:bg-white pressable shadow-lg cursor-pointer", children: "Reveal Combined Vibe & Recommendation" }) }), isVibeRevealed && ((0, jsx_runtime_1.jsxs)("div", { className: "p-8 sm:p-12 bg-[#141413] text-[#F3EFE6] border-2 border-[#141413] shadow-2xl space-y-6 dialog-enter", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between text-xs font-mono", children: [(0, jsx_runtime_1.jsx)("span", { className: "text-[#D9F044] uppercase font-bold tracking-widest", children: "VIBE CONVERGENCE REPORT" }), (0, jsx_runtime_1.jsx)("span", { className: "text-white/55", children: combinedVibe.vibeScore })] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-2", children: [(0, jsx_runtime_1.jsx)("h3", { className: "font-display text-3xl sm:text-4xl font-bold text-white", children: combinedVibe.headline }), (0, jsx_runtime_1.jsx)("p", { className: "text-sm text-white/80 leading-relaxed font-serif italic max-w-2xl", children: combinedVibe.description })] }), (0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-white/15 text-xs font-mono", children: [(0, jsx_runtime_1.jsxs)("div", { className: "p-4 bg-[#1D1C19] border border-white/15 space-y-2", children: [(0, jsx_runtime_1.jsxs)("div", { className: "text-[#D9F044] uppercase text-[10px] flex items-center gap-1.5 font-bold", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Disc3, { size: 13, className: "animate-spin" }), (0, jsx_runtime_1.jsx)("span", { children: "RECOMMENDED TRACK" })] }), (0, jsx_runtime_1.jsx)("div", { className: "text-sm font-bold text-white", children: combinedVibe.recommendedTrack }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => onPlayTrack('bed_peace_vibe'), className: "text-xs text-[#D9F044] hover:underline cursor-pointer", children: "Play in Background \u2192" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "p-4 bg-[#1D1C19] border border-white/15 space-y-2", children: [(0, jsx_runtime_1.jsxs)("div", { className: "text-[#D94C36] uppercase text-[10px] flex items-center gap-1.5 font-bold", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Utensils, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: "DINNER / MUNCHIES PLAN" })] }), (0, jsx_runtime_1.jsx)("div", { className: "text-sm font-bold text-white", children: combinedVibe.dinnerIdea })] })] })] }))] })), activeTab === 'randomizer' && ((0, jsx_runtime_1.jsxs)("div", { className: "max-w-xl mx-auto text-center space-y-8", children: [(0, jsx_runtime_1.jsxs)("div", { className: "space-y-2", children: [(0, jsx_runtime_1.jsx)("div", { className: "text-[10px] font-mono uppercase tracking-widest text-[#A84735] font-bold", children: "SPONTANEITY ENGINE" }), (0, jsx_runtime_1.jsx)("h2", { className: "font-display text-3xl font-bold", children: "The Randomizer" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "p-8 sm:p-12 bg-[#FAF7F2] border-2 border-[#141413] shadow-2xl space-y-6 min-h-[280px] flex flex-col justify-between text-left", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between text-xs font-mono", children: [(0, jsx_runtime_1.jsx)("span", { className: "px-2 py-0.5 bg-[#141413] text-[#D9F044] text-[10px] font-bold", children: randomItem.category }), (0, jsx_runtime_1.jsx)("span", { className: "text-[#827C70]", children: randomItem.vibeTag })] }), (0, jsx_runtime_1.jsxs)("div", { className: "my-auto space-y-2", children: [(0, jsx_runtime_1.jsx)("h3", { className: "font-display text-2xl sm:text-3xl font-bold text-[#141413]", children: randomItem.title }), (0, jsx_runtime_1.jsx)("p", { className: "text-sm text-[#33312B] leading-relaxed font-serif italic", children: randomItem.description })] }), (0, jsx_runtime_1.jsxs)("div", { className: "pt-4 border-t border-dashed border-[#141413]/30 flex items-center justify-between text-xs font-mono text-[#827C70]", children: [(0, jsx_runtime_1.jsx)("span", { children: "STATUS: WAITING TO BE PERFORMED" }), (0, jsx_runtime_1.jsx)("span", { children: "RANDOMIZED // 001" })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-center gap-3 flex-wrap", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: handleRollRandomizer, disabled: isRolling, className: "px-7 py-3.5 rounded-full bg-[#141413] hover:bg-[#8E3542] text-white font-mono text-sm font-bold flex items-center gap-2.5 pressable shadow-xl cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Dice5, { size: 18, className: isRolling ? 'animate-spin' : '' }), (0, jsx_runtime_1.jsx)("span", { children: isRolling ? 'ROLLING...' : 'ROLL THE DICE' })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", disabled: isAiRandomLoading, onClick: async () => {
                                        setIsAiRandomLoading(true);
                                        try {
                                            const r = await fetch('/api/games/generate', {
                                                method: 'POST',
                                                headers: { 'Content-Type': 'application/json' },
                                                body: JSON.stringify({ type: 'randomizer', userRole: identity }),
                                            });
                                            const data = await r.json();
                                            const parsed = typeof data.result === 'string' ? JSON.parse(data.result) : data.result;
                                            if (parsed?.title) {
                                                setRandomItem({
                                                    id: `ai_rand_${Date.now()}`,
                                                    category: parsed.category || 'AI IDEA',
                                                    title: parsed.title,
                                                    description: parsed.description || '',
                                                    vibeTag: parsed.vibeTag || 'SPONTANEOUS',
                                                });
                                                (0, canvas_confetti_1.default)({ particleCount: 30, spread: 60, colors: ['#D9F944', '#8E3542'] });
                                            }
                                        }
                                        catch { }
                                        setIsAiRandomLoading(false);
                                    }, className: "px-7 py-3.5 rounded-full bg-[#D9F044] hover:bg-white text-[#141413] border border-[#141413] font-mono text-sm font-bold flex items-center gap-2 pressable shadow-xl cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Sparkles, { size: 18 }), (0, jsx_runtime_1.jsx)("span", { children: isAiRandomLoading ? 'THINKING...' : 'AI SURPRISE' })] })] })] }))] }) }));
};
exports.PlaygroundSection = PlaygroundSection;
