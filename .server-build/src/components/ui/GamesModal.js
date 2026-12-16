"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GamesModal = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const lucide_react_1 = require("lucide-react");
const canvas_confetti_1 = __importDefault(require("canvas-confetti"));
const gameLogic_1 = require("../../utils/gameLogic");
const audioEngine_1 = require("../../utils/audioEngine");
const GamesModal = ({ isOpen, onClose, initialGameType = 'couple_trivia', }) => {
    const [activeTab, setActiveTab] = (0, react_1.useState)(initialGameType === 'truth_or_dare'
        ? 'truth_dare'
        : initialGameType === 'roast_battle'
            ? 'roast'
            : 'trivia');
    // Trivia state
    const [currentQIndex, setCurrentQIndex] = (0, react_1.useState)(0);
    const [userAnswers, setUserAnswers] = (0, react_1.useState)({});
    const [selectedOption, setSelectedOption] = (0, react_1.useState)(null);
    const [isAnswerSubmitted, setIsAnswerSubmitted] = (0, react_1.useState)(false);
    const [isQuizFinished, setIsQuizFinished] = (0, react_1.useState)(false);
    // Truth or Dare state
    const [currentTodIndex, setCurrentTodIndex] = (0, react_1.useState)(0);
    const [todItems] = (0, react_1.useState)(gameLogic_1.PRESET_TRUTH_OR_DARE);
    // Roast Battle state
    const [currentRoast, setCurrentRoast] = (0, react_1.useState)("John claims he's the master chef of the loft, but we all know who really saves the kitchen whenever garlic enters the equation!");
    const [isGeneratingRoast, setIsGeneratingRoast] = (0, react_1.useState)(false);
    const currentQuestion = gameLogic_1.PRESET_TRIVIA[currentQIndex];
    const handleSelectAnswer = (idx) => {
        if (isAnswerSubmitted)
            return;
        setSelectedOption(idx);
        setIsAnswerSubmitted(true);
        const isCorrect = idx === currentQuestion.correctIndex;
        setUserAnswers((prev) => ({ ...prev, [currentQuestion.id]: idx }));
        if (isCorrect) {
            audioEngine_1.audioEngine.playSfx('pop');
        }
    };
    const handleNextQuestion = () => {
        setSelectedOption(null);
        setIsAnswerSubmitted(false);
        if (currentQIndex + 1 < gameLogic_1.PRESET_TRIVIA.length) {
            setCurrentQIndex((prev) => prev + 1);
        }
        else {
            setIsQuizFinished(true);
            (0, canvas_confetti_1.default)({
                particleCount: 80,
                spread: 60,
                origin: { y: 0.6 },
            });
            audioEngine_1.audioEngine.playSfx('portal');
        }
    };
    const handleResetQuiz = () => {
        setCurrentQIndex(0);
        setUserAnswers({});
        setSelectedOption(null);
        setIsAnswerSubmitted(false);
        setIsQuizFinished(false);
    };
    const handleNextTruthOrDare = () => {
        const nextIdx = (currentTodIndex + 1) % todItems.length;
        setCurrentTodIndex(nextIdx);
        audioEngine_1.audioEngine.playSfx('pop');
    };
    const handleGenerateRoast = async () => {
        setIsGeneratingRoast(true);
        try {
            const res = await fetch('/api/games/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type: 'roast' }),
            });
            const data = await res.json();
            if (data.result) {
                setCurrentRoast(data.result);
            }
        }
        catch (err) {
            console.warn('Failed to generate roast:', err);
        }
        finally {
            setIsGeneratingRoast(false);
        }
    };
    if (!isOpen)
        return null;
    const currentTod = todItems[currentTodIndex];
    const quizResult = (0, gameLogic_1.calculateQuizScore)(userAnswers, gameLogic_1.PRESET_TRIVIA);
    return ((0, jsx_runtime_1.jsx)("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-4 clay-backdrop", children: (0, jsx_runtime_1.jsxs)("div", { className: "relative w-full max-w-2xl clay-surface-elevated overflow-hidden flex flex-col max-h-[88vh]", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between px-6 py-4 border-b border-slate-700/60 bg-slate-900/40", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-3.5", children: [(0, jsx_runtime_1.jsx)("div", { className: "w-11 h-11 clay-btn-yellow flex items-center justify-center text-slate-950 shrink-0", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Gamepad2, { size: 24 }) }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)("h2", { className: "type-heading", children: "Couple Arcade Lounge" }), (0, jsx_runtime_1.jsx)("span", { className: "text-slate-500", "aria-hidden": "true", children: "\u00B7" }), (0, jsx_runtime_1.jsx)("span", { className: "type-kicker text-amber-400", children: "Playful Challenges" })] }), (0, jsx_runtime_1.jsx)("p", { className: "type-meta text-slate-400", children: "Mini-Games \u00B7 Trivia \u00B7 Playful Roasts" })] })] }), (0, jsx_runtime_1.jsx)("button", { onClick: onClose, className: "p-2 clay-btn-neutral text-slate-400 hover:text-white cursor-pointer", children: (0, jsx_runtime_1.jsx)(lucide_react_1.X, { size: 17 }) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2 px-6 py-3 border-b border-slate-800 bg-slate-950/40", children: [(0, jsx_runtime_1.jsxs)("button", { onClick: () => setActiveTab('trivia'), className: `flex items-center gap-2 px-4 py-2 text-xs font-bold cursor-pointer transition-all ${activeTab === 'trivia'
                                ? 'clay-btn-yellow'
                                : 'clay-btn-neutral text-slate-400'}`, children: [(0, jsx_runtime_1.jsx)(lucide_react_1.HelpCircle, { size: 14 }), (0, jsx_runtime_1.jsx)("span", { children: "Who Knows Who Better?" })] }), (0, jsx_runtime_1.jsxs)("button", { onClick: () => setActiveTab('truth_dare'), className: `flex items-center gap-2 px-4 py-2 text-xs font-bold cursor-pointer transition-all ${activeTab === 'truth_dare'
                                ? 'clay-btn-red'
                                : 'clay-btn-neutral text-slate-400'}`, children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Shuffle, { size: 14 }), (0, jsx_runtime_1.jsx)("span", { children: "Truth or Dare" })] }), (0, jsx_runtime_1.jsxs)("button", { onClick: () => setActiveTab('roast'), className: `flex items-center gap-2 px-4 py-2 text-xs font-bold cursor-pointer transition-all ${activeTab === 'roast'
                                ? 'clay-btn-blue'
                                : 'clay-btn-neutral text-slate-400'}`, children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Flame, { size: 14 }), (0, jsx_runtime_1.jsx)("span", { children: "AI Roast Battle" })] })] }), activeTab === 'trivia' && ((0, jsx_runtime_1.jsx)("div", { className: "p-6 overflow-y-auto space-y-4", children: !isQuizFinished ? ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between type-meta text-slate-400 font-semibold", children: [(0, jsx_runtime_1.jsxs)("span", { children: ["Question ", currentQIndex + 1, " of ", gameLogic_1.PRESET_TRIVIA.length] }), (0, jsx_runtime_1.jsxs)("span", { className: "capitalize font-mono text-amber-400", children: ["Category: ", currentQuestion.category] })] }), (0, jsx_runtime_1.jsx)("h3", { className: "type-heading text-white leading-snug", children: currentQuestion.question }), (0, jsx_runtime_1.jsx)("div", { className: "space-y-3 pt-2", children: currentQuestion.options.map((opt, idx) => {
                                    let btnStyle = 'clay-surface hover:border-slate-500/80 text-slate-100';
                                    if (isAnswerSubmitted) {
                                        if (idx === currentQuestion.correctIndex) {
                                            btnStyle = 'clay-btn-blue text-white ring-2 ring-emerald-400';
                                        }
                                        else if (idx === selectedOption) {
                                            btnStyle = 'clay-btn-red text-white';
                                        }
                                    }
                                    return ((0, jsx_runtime_1.jsxs)("button", { onClick: () => handleSelectAnswer(idx), disabled: isAnswerSubmitted, className: `w-full p-4 text-left type-title font-bold transition-all flex items-center justify-between cursor-pointer ${btnStyle}`, children: [(0, jsx_runtime_1.jsx)("span", { children: opt }), isAnswerSubmitted && idx === currentQuestion.correctIndex && ((0, jsx_runtime_1.jsx)(lucide_react_1.CheckCircle2, { size: 18, className: "text-emerald-300 shrink-0 ml-2" }))] }, idx));
                                }) }), isAnswerSubmitted && ((0, jsx_runtime_1.jsxs)("div", { className: "p-4 clay-well flex items-center justify-between gap-3 mt-4", children: [(0, jsx_runtime_1.jsxs)("p", { className: "type-body text-slate-200 leading-relaxed", children: ["\uD83D\uDCA1 ", (0, jsx_runtime_1.jsx)("span", { className: "text-amber-400 font-bold", children: "Inside Story:" }), ' ', currentQuestion.funFact] }), (0, jsx_runtime_1.jsx)("button", { onClick: handleNextQuestion, className: "px-5 py-2.5 clay-btn-yellow font-black text-xs cursor-pointer whitespace-nowrap", children: currentQIndex + 1 < gameLogic_1.PRESET_TRIVIA.length ? 'Next Question' : 'View Results' })] }))] })) : (
                    /* Quiz Finished Summary */
                    (0, jsx_runtime_1.jsxs)("div", { className: "text-center py-6 space-y-4", children: [(0, jsx_runtime_1.jsx)("div", { className: "w-16 h-16 rounded-2xl clay-btn-yellow flex items-center justify-center mx-auto shadow-lg", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Trophy, { size: 32 }) }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("h3", { className: "type-heading text-white mb-1", children: "Trivia Round Completed!" }), (0, jsx_runtime_1.jsx)("p", { className: "type-kicker text-amber-400 font-bold", children: quizResult.rating })] }), (0, jsx_runtime_1.jsxs)("div", { className: "type-display text-white", children: [quizResult.score, " / ", quizResult.total, " (", quizResult.percentage, "%)"] }), (0, jsx_runtime_1.jsx)("p", { className: "type-body text-slate-400 max-w-md mx-auto leading-relaxed", children: "Whether fully synchronized or playfully chaotic, this universe is exclusively yours." }), (0, jsx_runtime_1.jsx)("button", { onClick: handleResetQuiz, className: "px-6 py-3 clay-btn-yellow font-black text-xs cursor-pointer", children: "Play Again" })] })) })), activeTab === 'truth_dare' && ((0, jsx_runtime_1.jsxs)("div", { className: "p-8 text-center space-y-6", children: [(0, jsx_runtime_1.jsx)("div", { className: "flex justify-center", children: (0, jsx_runtime_1.jsxs)("span", { className: "type-kicker text-rose-400 font-mono", children: [currentTod.type.toUpperCase(), " ", (0, jsx_runtime_1.jsx)("span", { className: "text-slate-600", children: "\u00B7" }), " ", currentTod.intensity] }) }), (0, jsx_runtime_1.jsx)("div", { className: "p-8 clay-surface", children: (0, jsx_runtime_1.jsxs)("p", { className: "type-heading text-white leading-relaxed", children: ["\"", currentTod.text, "\""] }) }), (0, jsx_runtime_1.jsxs)("button", { onClick: handleNextTruthOrDare, className: "px-6 py-3.5 clay-btn-red text-xs font-black flex items-center gap-2 mx-auto cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.RefreshCw, { size: 15 }), (0, jsx_runtime_1.jsx)("span", { children: "Draw Next Card" })] })] })), activeTab === 'roast' && ((0, jsx_runtime_1.jsxs)("div", { className: "p-8 text-center space-y-6", children: [(0, jsx_runtime_1.jsx)("div", { className: "flex justify-center", children: (0, jsx_runtime_1.jsx)("span", { className: "type-kicker text-blue-400 font-mono", children: "Pixel's Playful Couple Roast" }) }), (0, jsx_runtime_1.jsx)("div", { className: "p-8 clay-surface", children: (0, jsx_runtime_1.jsxs)("p", { className: "type-heading text-slate-100 leading-relaxed font-medium", children: ["\"", currentRoast, "\""] }) }), (0, jsx_runtime_1.jsxs)("button", { onClick: handleGenerateRoast, disabled: isGeneratingRoast, className: "px-6 py-3.5 clay-btn-blue disabled:opacity-50 text-xs font-black flex items-center gap-2 mx-auto cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Sparkles, { size: 15 }), (0, jsx_runtime_1.jsx)("span", { children: isGeneratingRoast ? 'Generating roast...' : 'Generate New Roast' })] })] }))] }) }));
};
exports.GamesModal = GamesModal;
