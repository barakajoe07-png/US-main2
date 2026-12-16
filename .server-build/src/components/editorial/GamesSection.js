"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GamesSection = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const lucide_react_1 = require("lucide-react");
const canvas_confetti_1 = __importDefault(require("canvas-confetti"));
const audioEngine_1 = require("../../utils/audioEngine");
const beatCatcherGame_1 = require("../../utils/beatCatcherGame");
const gameLogic_1 = require("../../utils/gameLogic");
const FirebaseProvider_1 = require("../FirebaseProvider");
const firebase_1 = require("../../firebase");
const LANE_KEYS = ['D', 'F', 'J', 'K'];
const LANE_COLORS = ['#7D3C46', '#B07D4F', '#4E6B66', '#8E5A68'];
const LANE_FREQ = [261.63, 329.63, 392.0, 523.25];
const GamesSection = ({ initialTab = 'beat', autoStartBeat = false, }) => {
    const { user, isSyncActive } = (0, FirebaseProvider_1.useFirebase)();
    const [activeTab, setActiveTab] = (0, react_1.useState)(initialTab);
    (0, react_1.useEffect)(() => {
        setActiveTab(initialTab);
    }, [initialTab]);
    // ==================== BEAT CATCHER STATE ====================
    const [bestScore, setBestScore] = (0, react_1.useState)(() => {
        try {
            return Number(localStorage.getItem('slappy_cosmic_beat_best') || 0);
        }
        catch {
            return 0;
        }
    });
    const [isMuted, setIsMuted] = (0, react_1.useState)(false);
    const [hudState, setHudState] = (0, react_1.useState)(() => (0, beatCatcherGame_1.createInitialBeatState)(bestScore, autoStartBeat));
    const stateRef = (0, react_1.useRef)(hudState);
    const particlesRef = (0, react_1.useRef)([]);
    const canvasRef = (0, react_1.useRef)(null);
    const audioCtxRef = (0, react_1.useRef)(null);
    const scoreSubmittedRef = (0, react_1.useRef)(false);
    // Sync document.body.dataset.state whenever Beat Catcher tab is mounted
    (0, react_1.useEffect)(() => {
        if (activeTab !== 'beat') {
            delete document.body.dataset.state;
            return;
        }
        document.body.dataset.state = hudState.phase;
        return () => {
            delete document.body.dataset.state;
        };
    }, [activeTab, hudState.phase]);
    (0, react_1.useEffect)(() => {
        if (hudState.bestScore > bestScore) {
            setBestScore(hudState.bestScore);
            try {
                localStorage.setItem('slappy_cosmic_beat_best', String(hudState.bestScore));
            }
            catch {
                // Ignore storage error
            }
        }
        if (hudState.phase === 'gameover' && !scoreSubmittedRef.current) {
            scoreSubmittedRef.current = true;
            if (isSyncActive && user && hudState.score > 0) {
                void (0, firebase_1.saveGameScoreToFirestore)(user.uid, {
                    gameId: 'cosmic_beat',
                    playerLabel: user.displayName || 'Mr. & Mrs. Slappy',
                    score: hudState.score,
                    maxCombo: hudState.maxCombo,
                    accuracy: (0, beatCatcherGame_1.calculateBeatAccuracy)(hudState.hits, hudState.misses),
                }).catch(() => { });
            }
        }
    }, [hudState, bestScore, isSyncActive, user]);
    const playSynthTone = (0, react_1.useCallback)((freq, type = 'triangle', dur = 0.14) => {
        if (isMuted)
            return;
        try {
            if (!audioCtxRef.current) {
                audioCtxRef.current = new AudioContext();
            }
            const ctx = audioCtxRef.current;
            if (ctx.state === 'suspended')
                void ctx.resume();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, ctx.currentTime);
            gain.gain.setValueAtTime(0.14, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + dur);
        }
        catch {
            // Ignore AudioContext error in headless shells
        }
    }, [isMuted]);
    const spawnBurst = (0, react_1.useCallback)((lane, color) => {
        const canvas = canvasRef.current;
        const width = canvas?.width || 520;
        const height = canvas?.height || 440;
        const laneWidth = width / 4;
        const cx = lane * laneWidth + laneWidth / 2;
        const cy = height * beatCatcherGame_1.HIT_LINE_Y;
        for (let i = 0; i < 12; i++) {
            const angle = (Math.PI * 2 * i) / 12 + Math.random() * 0.3;
            const speed = 70 + Math.random() * 140;
            particlesRef.current.push({
                x: cx,
                y: cy,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 0.45,
                color,
            });
        }
    }, []);
    const handleStartBeat = (0, react_1.useCallback)(() => {
        scoreSubmittedRef.current = false;
        particlesRef.current = [];
        const fresh = (0, beatCatcherGame_1.createInitialBeatState)(bestScore, true);
        stateRef.current = fresh;
        setHudState(fresh);
        audioEngine_1.audioEngine.playSfx('portal');
    }, [bestScore]);
    const handleTogglePause = (0, react_1.useCallback)(() => {
        setHudState((prev) => {
            if (prev.phase !== 'playing' && prev.phase !== 'paused')
                return prev;
            const nextPhase = prev.phase === 'playing' ? 'paused' : 'playing';
            const updated = { ...prev, phase: nextPhase };
            stateRef.current = updated;
            return updated;
        });
    }, []);
    const handleLaneTrigger = (0, react_1.useCallback)((lane) => {
        const current = stateRef.current;
        if (current.phase !== 'playing')
            return;
        const { state: nextState, outcome } = (0, beatCatcherGame_1.triggerLaneHit)(current, lane);
        stateRef.current = nextState;
        setHudState(nextState);
        if (outcome === 'perfect' || outcome === 'good') {
            playSynthTone(LANE_FREQ[lane], 'triangle', 0.14);
            spawnBurst(lane, LANE_COLORS[lane]);
            if (nextState.combo > 0 && nextState.combo % 10 === 0) {
                (0, canvas_confetti_1.default)({ particleCount: 30, spread: 45, origin: { y: 0.6 } });
            }
        }
        else if (outcome === 'glitch') {
            playSynthTone(95, 'sawtooth', 0.24);
            spawnBurst(lane, '#B91C1C');
        }
        else {
            playSynthTone(150, 'sine', 0.06);
        }
    }, [playSynthTone, spawnBurst]);
    // Beat Catcher keyboard shortcuts when Beat Catcher tab active
    (0, react_1.useEffect)(() => {
        if (activeTab !== 'beat')
            return;
        const onKeyDown = (e) => {
            if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target?.tagName))
                return;
            const key = e.key.toUpperCase();
            if (key === 'M') {
                e.preventDefault();
                setIsMuted((prev) => !prev);
                return;
            }
            if (e.key === 'Escape' || key === 'P') {
                if (stateRef.current.phase === 'playing' || stateRef.current.phase === 'paused') {
                    e.preventDefault();
                    handleTogglePause();
                }
                return;
            }
            if ((e.key === ' ' || e.key === 'Enter') &&
                (stateRef.current.phase === 'title' || stateRef.current.phase === 'gameover')) {
                e.preventDefault();
                handleStartBeat();
                return;
            }
            const laneIdx = LANE_KEYS.indexOf(key);
            if (laneIdx !== -1) {
                e.preventDefault();
                handleLaneTrigger(laneIdx);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [activeTab, handleLaneTrigger, handleStartBeat, handleTogglePause]);
    // Fixed-clamped 2D Canvas rAF simulation loop
    (0, react_1.useEffect)(() => {
        if (activeTab !== 'beat')
            return;
        let rafId = 0;
        let lastTime = performance.now();
        let syncAccumulator = 0;
        const frame = (now) => {
            const rawDt = Math.min((now - lastTime) / 1000, 0.05);
            lastTime = now;
            if (stateRef.current.phase === 'playing') {
                const { state: stepped, missedThisTick } = (0, beatCatcherGame_1.stepBeatCatcher)(stateRef.current, rawDt);
                stateRef.current = stepped;
                if (missedThisTick > 0) {
                    playSynthTone(110, 'sawtooth', 0.16);
                }
                syncAccumulator += rawDt;
                if (syncAccumulator >= 0.05 || stepped.phase !== 'playing') {
                    syncAccumulator = 0;
                    setHudState(stepped);
                }
            }
            const alive = [];
            for (const p of particlesRef.current) {
                const nx = p.x + p.vx * rawDt;
                const ny = p.y + p.vy * rawDt;
                const nl = p.life - rawDt;
                if (nl > 0) {
                    alive.push({ ...p, x: nx, y: ny, life: nl });
                }
            }
            particlesRef.current = alive;
            const canvas = canvasRef.current;
            const ctx = canvas?.getContext('2d');
            if (canvas && ctx) {
                const w = canvas.width;
                const h = canvas.height;
                const st = stateRef.current;
                ctx.save();
                if (st.trauma > 0.01) {
                    const shake = st.trauma * 6;
                    ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
                }
                // Warm archival espresso stage gradient
                const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
                bgGrad.addColorStop(0, '#1D1815');
                bgGrad.addColorStop(1, '#29211D');
                ctx.fillStyle = bgGrad;
                ctx.fillRect(0, 0, w, h);
                const laneW = w / 4;
                const hitY = h * beatCatcherGame_1.HIT_LINE_Y;
                for (let i = 0; i < 4; i++) {
                    const flash = st.activeLaneFlash[i];
                    if (flash > 0) {
                        ctx.fillStyle = LANE_COLORS[i] + Math.round(flash * 60).toString(16).padStart(2, '0');
                        ctx.fillRect(i * laneW, 0, laneW, h);
                    }
                    ctx.strokeStyle = 'rgba(243, 236, 231, 0.1)';
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(i * laneW, 0);
                    ctx.lineTo(i * laneW, h);
                    ctx.stroke();
                    // Receptor ring
                    ctx.strokeStyle = LANE_COLORS[i];
                    ctx.lineWidth = 2.5;
                    ctx.beginPath();
                    ctx.arc(i * laneW + laneW / 2, hitY, 19 + flash * 4, 0, Math.PI * 2);
                    ctx.stroke();
                }
                // Baseline
                ctx.strokeStyle = 'rgba(250, 247, 242, 0.28)';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(0, hitY);
                ctx.lineTo(w, hitY);
                ctx.stroke();
                // Falling notes
                for (const note of st.notes) {
                    const cx = note.lane * laneW + laneW / 2;
                    const cy = note.y * h;
                    ctx.save();
                    if (note.kind === 'glitch') {
                        ctx.fillStyle = '#B91C1C';
                        ctx.strokeStyle = '#FECACA';
                        ctx.lineWidth = 2;
                        ctx.beginPath();
                        ctx.moveTo(cx, cy - 15);
                        ctx.lineTo(cx + 15, cy);
                        ctx.lineTo(cx, cy + 15);
                        ctx.lineTo(cx - 15, cy);
                        ctx.closePath();
                        ctx.fill();
                        ctx.stroke();
                    }
                    else {
                        ctx.fillStyle = note.kind === 'golden' ? '#D4A359' : LANE_COLORS[note.lane];
                        ctx.strokeStyle = '#FAF7F2';
                        ctx.lineWidth = 2;
                        ctx.beginPath();
                        ctx.arc(cx, cy, note.kind === 'golden' ? 16 : 14, 0, Math.PI * 2);
                        ctx.fill();
                        ctx.stroke();
                    }
                    ctx.restore();
                }
                // Burst particles
                for (const p of particlesRef.current) {
                    ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 0.45));
                    ctx.fillStyle = p.color;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.globalAlpha = 1;
                ctx.restore();
            }
            rafId = requestAnimationFrame(frame);
        };
        rafId = requestAnimationFrame(frame);
        return () => cancelAnimationFrame(rafId);
    }, [activeTab, playSynthTone]);
    // ==================== COUPLE TRIVIA, TRUTH OR DARE & ROAST ====================
    const [currentQIndex, setCurrentQIndex] = (0, react_1.useState)(0);
    const [userAnswers, setUserAnswers] = (0, react_1.useState)({});
    const [selectedOption, setSelectedOption] = (0, react_1.useState)(null);
    const [isAnswerSubmitted, setIsAnswerSubmitted] = (0, react_1.useState)(false);
    const [isQuizFinished, setIsQuizFinished] = (0, react_1.useState)(false);
    const [currentTodIndex, setCurrentTodIndex] = (0, react_1.useState)(0);
    const [todItems] = (0, react_1.useState)(gameLogic_1.PRESET_TRUTH_OR_DARE);
    const [currentRoast, setCurrentRoast] = (0, react_1.useState)("Mr. Slappy insists he can handle Level 5 hot pot without sweating, yet two cartons of soy milk mysteriously vanish before the noodles arrive.");
    const [isGeneratingRoast, setIsGeneratingRoast] = (0, react_1.useState)(false);
    const currentQuestion = gameLogic_1.PRESET_TRIVIA[currentQIndex];
    const quizResult = (0, gameLogic_1.calculateQuizScore)(userAnswers, gameLogic_1.PRESET_TRIVIA);
    const currentTod = todItems[currentTodIndex];
    const accuracy = (0, beatCatcherGame_1.calculateBeatAccuracy)(hudState.hits, hudState.misses);
    const handleSelectAnswer = (idx) => {
        if (isAnswerSubmitted)
            return;
        setSelectedOption(idx);
        setIsAnswerSubmitted(true);
        setUserAnswers((prev) => ({ ...prev, [currentQuestion.id]: idx }));
        if (idx === currentQuestion.correctIndex)
            audioEngine_1.audioEngine.playSfx('pop');
    };
    const handleNextQuestion = () => {
        setSelectedOption(null);
        setIsAnswerSubmitted(false);
        if (currentQIndex + 1 < gameLogic_1.PRESET_TRIVIA.length) {
            setCurrentQIndex((prev) => prev + 1);
        }
        else {
            setIsQuizFinished(true);
            (0, canvas_confetti_1.default)({ particleCount: 70, spread: 55, origin: { y: 0.6 } });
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
                setCurrentRoast(String(data.result));
                audioEngine_1.audioEngine.playSfx('bell');
            }
        }
        catch {
            // Keep current note
        }
        finally {
            setIsGeneratingRoast(false);
        }
    };
    return ((0, jsx_runtime_1.jsxs)("div", { className: "max-w-5xl mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-10", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-col sm:flex-row sm:items-end justify-between gap-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "space-y-2.5", children: [(0, jsx_runtime_1.jsx)("div", { className: "editorial-kicker", children: "05 / Games" }), (0, jsx_runtime_1.jsx)("h1", { className: "font-display text-3xl sm:text-5xl font-normal tracking-tight text-[#1F1B18]", children: "Playful rituals for two." }), (0, jsx_runtime_1.jsx)("p", { className: "text-sm sm:text-[15px] text-[#5C534D]", children: "Vinyl rhythm sessions, honest trivia, truth or dare prompts, and light-hearted roasts." })] }), (0, jsx_runtime_1.jsx)("div", { className: "inline-flex flex-wrap p-1 bg-[#EAE1D8] border border-[#DDD2C7] rounded self-start sm:self-auto shrink-0", children: [
                            { id: 'beat', label: 'Beat Catcher' },
                            { id: 'trivia', label: 'Couple Trivia' },
                            { id: 'truth_dare', label: 'Truth or Dare' },
                            { id: 'roast', label: 'Roast Notes' },
                        ].map((tab) => ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setActiveTab(tab.id), className: `px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap cursor-pointer transition-colors ${activeTab === tab.id
                                ? 'bg-[#FAF7F2] text-[#1F1B18] shadow-xs'
                                : 'text-[#6B615A] hover:text-[#1F1B18]'}`, children: tab.label }, tab.id))) })] }), activeTab === 'beat' && ((0, jsx_runtime_1.jsxs)("div", { className: "editorial-card max-w-2xl mx-auto overflow-hidden", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between px-5 py-3 border-b border-[#E5DDD5] bg-[#F5EFEA]", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-4 font-mono tabular-nums text-xs", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("span", { className: "text-[#8A8078] mr-1.5", children: "SCORE" }), (0, jsx_runtime_1.jsx)("span", { className: "text-[#1F1B18] font-semibold text-sm", children: hudState.score })] }), (0, jsx_runtime_1.jsxs)("div", { className: "text-[#7D3C46] font-semibold", children: [hudState.combo, "x"] }), (0, jsx_runtime_1.jsx)("div", { className: "flex items-center gap-1", "aria-label": "Vitality", children: Array.from({ length: hudState.maxVitality }).map((_, idx) => ((0, jsx_runtime_1.jsx)("span", { className: `w-2.5 h-2.5 rounded-full ${idx < hudState.vitality ? 'bg-[#7D3C46]' : 'bg-[#D8CEC4]'}` }, idx))) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-1.5", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setIsMuted((prev) => !prev), "aria-label": isMuted ? 'Unmute audio (M)' : 'Mute audio (M)', className: "p-1.5 rounded border border-[#D8CEC4] bg-white text-[#5C534D] hover:text-[#1F1B18] cursor-pointer", title: "Mute (M)", children: isMuted ? (0, jsx_runtime_1.jsx)(lucide_react_1.VolumeX, { size: 14 }) : (0, jsx_runtime_1.jsx)(lucide_react_1.Volume2, { size: 14 }) }), (hudState.phase === 'playing' || hudState.phase === 'paused') && ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: handleTogglePause, "aria-label": hudState.phase === 'paused' ? 'Resume game' : 'Pause game', className: "p-1.5 rounded border border-[#D8CEC4] bg-white text-[#5C534D] hover:text-[#1F1B18] cursor-pointer", title: "Pause (P)", children: hudState.phase === 'paused' ? (0, jsx_runtime_1.jsx)(lucide_react_1.Play, { size: 14 }) : (0, jsx_runtime_1.jsx)(lucide_react_1.Pause, { size: 14 }) }))] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "relative w-full aspect-[4/3.4] max-h-[540px] bg-[#1D1815]", children: [(0, jsx_runtime_1.jsx)("canvas", { ref: canvasRef, width: 520, height: 440, className: "w-full h-full block" }), hudState.phase === 'playing' && ((0, jsx_runtime_1.jsx)("div", { className: "pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded bg-[#26201C]/85 border border-[#5C534D] text-[11px] font-mono text-[#FAF7F2]", children: hudState.lastJudgeText })), hudState.phase === 'title' && ((0, jsx_runtime_1.jsxs)("div", { className: "absolute inset-0 bg-[#1D1815]/94 flex flex-col items-center justify-center p-6 text-center space-y-5", children: [(0, jsx_runtime_1.jsxs)("svg", { width: "56", height: "56", viewBox: "0 0 64 64", fill: "none", "aria-hidden": "true", children: [(0, jsx_runtime_1.jsx)("circle", { cx: "32", cy: "32", r: "28", stroke: "#FAF7F2", strokeWidth: "2.5", fill: "#29211D" }), (0, jsx_runtime_1.jsx)("circle", { cx: "32", cy: "32", r: "14", stroke: "#D4A359", strokeWidth: "2" }), (0, jsx_runtime_1.jsx)("circle", { cx: "32", cy: "32", r: "4", fill: "#7D3C46" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-1.5", children: [(0, jsx_runtime_1.jsx)("h2", { className: "font-display text-2xl text-[#FAF7F2]", children: "Vinyl Beat Catcher" }), (0, jsx_runtime_1.jsxs)("p", { className: "text-xs text-[#D5CBC2] max-w-xs mx-auto leading-relaxed", children: ["Catch falling notes with ", (0, jsx_runtime_1.jsx)("span", { className: "font-mono text-[#D4A359]", children: "[D] [F] [J] [K]" }), " or tap the keys below. Avoid sharp red glitches."] })] }), bestScore > 0 && ((0, jsx_runtime_1.jsxs)("div", { className: "text-xs font-mono text-[#D4A359] flex items-center gap-1.5", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Trophy, { size: 13 }), (0, jsx_runtime_1.jsxs)("span", { children: ["Best Record: ", bestScore, " pts"] })] })), (0, jsx_runtime_1.jsx)("button", { type: "button", "data-start": "true", onClick: handleStartBeat, className: "px-6 py-2.5 rounded bg-[#FAF7F2] hover:bg-white text-[#1F1B18] text-xs font-semibold tracking-wide cursor-pointer transition-transform active:scale-95", children: "Start Session" })] })), hudState.phase === 'paused' && ((0, jsx_runtime_1.jsxs)("div", { className: "absolute inset-0 bg-[#1D1815]/85 flex flex-col items-center justify-center p-6 text-center space-y-4", children: [(0, jsx_runtime_1.jsx)("h3", { className: "font-display text-2xl text-[#FAF7F2]", children: "Paused" }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-3", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: handleTogglePause, className: "px-5 py-2 rounded bg-[#FAF7F2] text-[#1F1B18] text-xs font-medium cursor-pointer", children: "Resume" }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: handleStartBeat, className: "px-5 py-2 rounded border border-[#7D6E65] text-[#FAF7F2] text-xs font-medium cursor-pointer", children: "Restart" })] })] })), hudState.phase === 'gameover' && ((0, jsx_runtime_1.jsxs)("div", { className: "absolute inset-0 bg-[#1D1815]/94 flex flex-col items-center justify-center p-6 text-center space-y-4", children: [(0, jsx_runtime_1.jsx)("h3", { className: "font-display text-2xl text-[#FAF7F2]", children: "Side Complete" }), (0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-3 gap-3 w-full max-w-xs font-mono tabular-nums text-xs", children: [(0, jsx_runtime_1.jsxs)("div", { className: "p-2.5 rounded bg-[#29211D] border border-[#4A3F38]", children: [(0, jsx_runtime_1.jsx)("div", { className: "text-[10px] text-[#A29890]", children: "SCORE" }), (0, jsx_runtime_1.jsx)("div", { className: "text-sm font-semibold text-[#FAF7F2]", children: hudState.score })] }), (0, jsx_runtime_1.jsxs)("div", { className: "p-2.5 rounded bg-[#29211D] border border-[#4A3F38]", children: [(0, jsx_runtime_1.jsx)("div", { className: "text-[10px] text-[#A29890]", children: "MAX COMBO" }), (0, jsx_runtime_1.jsxs)("div", { className: "text-sm font-semibold text-[#D4A359]", children: [hudState.maxCombo, "x"] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "p-2.5 rounded bg-[#29211D] border border-[#4A3F38]", children: [(0, jsx_runtime_1.jsx)("div", { className: "text-[10px] text-[#A29890]", children: "ACCURACY" }), (0, jsx_runtime_1.jsxs)("div", { className: "text-sm font-semibold text-[#FAF7F2]", children: [accuracy, "%"] })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "text-xs font-mono text-[#D4A359]", children: ["Best: ", hudState.bestScore, " pts"] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: handleStartBeat, className: "px-5 py-2.5 rounded bg-[#FAF7F2] hover:bg-white text-[#1F1B18] text-xs font-semibold flex items-center gap-1.5 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.RotateCcw, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: "Play Again" })] })] }))] }), (0, jsx_runtime_1.jsx)("div", { className: "grid grid-cols-4 gap-2 p-3 bg-[#F5EFEA] border-t border-[#E5DDD5]", children: LANE_KEYS.map((keyLabel, idx) => ((0, jsx_runtime_1.jsxs)("button", { type: "button", onMouseDown: () => handleLaneTrigger(idx), onTouchStart: (e) => {
                                e.preventDefault();
                                handleLaneTrigger(idx);
                            }, className: "py-2.5 rounded font-mono text-xs font-semibold border bg-white text-[#1F1B18] active:scale-95 transition-transform cursor-pointer select-none", style: { borderColor: LANE_COLORS[idx] }, children: ["[", keyLabel, "]"] }, keyLabel))) })] })), activeTab === 'trivia' && ((0, jsx_runtime_1.jsx)("div", { className: "editorial-card max-w-2xl mx-auto p-6 sm:p-10 space-y-6", children: !isQuizFinished ? ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between text-xs text-[#8A8078] border-b border-[#EAE1D8] pb-3", children: [(0, jsx_runtime_1.jsxs)("span", { children: ["Question ", currentQIndex + 1, " of ", gameLogic_1.PRESET_TRIVIA.length] }), (0, jsx_runtime_1.jsx)("span", { className: "editorial-kicker text-[#7D3C46]", children: currentQuestion.category })] }), (0, jsx_runtime_1.jsx)("h2", { className: "font-display text-2xl text-[#1F1B18] leading-snug", children: currentQuestion.question }), (0, jsx_runtime_1.jsx)("div", { className: "space-y-3", children: currentQuestion.options.map((opt, idx) => {
                                let cls = 'bg-white border-[#DDD2C7] text-[#1F1B18] hover:border-[#7D3C46]';
                                if (isAnswerSubmitted) {
                                    if (idx === currentQuestion.correctIndex) {
                                        cls = 'bg-[#F5EFEA] border-[#7D3C46] text-[#1F1B18] font-semibold';
                                    }
                                    else if (idx === selectedOption) {
                                        cls = 'bg-[#FAF0F0] border-[#B91C1C]/40 text-[#7D3C46]';
                                    }
                                }
                                return ((0, jsx_runtime_1.jsxs)("button", { type: "button", disabled: isAnswerSubmitted, onClick: () => handleSelectAnswer(idx), className: `w-full p-4 rounded border text-left text-sm flex items-center justify-between transition-colors cursor-pointer ${cls}`, children: [(0, jsx_runtime_1.jsx)("span", { children: opt }), isAnswerSubmitted && idx === currentQuestion.correctIndex && ((0, jsx_runtime_1.jsx)(lucide_react_1.CheckCircle2, { size: 16, className: "text-[#7D3C46] shrink-0" }))] }, idx));
                            }) }), isAnswerSubmitted && ((0, jsx_runtime_1.jsxs)("div", { className: "p-4 rounded bg-[#F5EFEA] border border-[#E4DAD1] flex flex-col sm:flex-row sm:items-center justify-between gap-3", children: [(0, jsx_runtime_1.jsxs)("p", { className: "text-xs text-[#3B332E]", children: [(0, jsx_runtime_1.jsx)("span", { className: "font-semibold text-[#7D3C46]", children: "Note: " }), currentQuestion.funFact] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: handleNextQuestion, className: "px-4 py-2 rounded bg-[#26201C] text-[#FAF7F2] text-xs font-medium whitespace-nowrap cursor-pointer shrink-0", children: currentQIndex + 1 < gameLogic_1.PRESET_TRIVIA.length ? 'Next Question' : 'See Summary' })] }))] })) : ((0, jsx_runtime_1.jsxs)("div", { className: "text-center py-6 space-y-4", children: [(0, jsx_runtime_1.jsx)("div", { className: "editorial-kicker text-[#7D3C46]", children: quizResult.rating }), (0, jsx_runtime_1.jsxs)("h2", { className: "font-display text-3xl text-[#1F1B18]", children: [quizResult.score, " / ", quizResult.total, " (", quizResult.percentage, "%)"] }), (0, jsx_runtime_1.jsx)("p", { className: "text-sm text-[#5C534D] max-w-md mx-auto", children: "Synchronized where it counts and playful everywhere else." }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: handleResetQuiz, className: "px-5 py-2.5 bg-[#26201C] text-[#FAF7F2] text-xs font-medium rounded cursor-pointer", children: "Play Again" })] })) })), activeTab === 'truth_dare' && ((0, jsx_runtime_1.jsxs)("div", { className: "editorial-card max-w-2xl mx-auto p-8 sm:p-12 text-center space-y-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "editorial-kicker text-[#7D3C46]", children: [currentTod.type, " \u00B7 ", currentTod.intensity] }), (0, jsx_runtime_1.jsxs)("blockquote", { className: "font-display italic text-2xl sm:text-3xl text-[#1F1B18] leading-relaxed", children: ["\u201C", currentTod.text, "\u201D"] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => {
                            setCurrentTodIndex((prev) => (prev + 1) % todItems.length);
                            audioEngine_1.audioEngine.playSfx('pop');
                        }, className: "px-5 py-2.5 bg-[#26201C] hover:bg-[#3A312B] text-[#FAF7F2] text-xs font-medium rounded inline-flex items-center gap-2 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.RefreshCw, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: "Draw Another Card" })] })] })), activeTab === 'roast' && ((0, jsx_runtime_1.jsxs)("div", { className: "editorial-card max-w-2xl mx-auto p-8 sm:p-12 text-center space-y-6", children: [(0, jsx_runtime_1.jsx)("div", { className: "editorial-kicker text-[#7D3C46]", children: "Pixel's Teasing Margin Note" }), (0, jsx_runtime_1.jsxs)("blockquote", { className: "font-display italic text-2xl text-[#1F1B18] leading-relaxed", children: ["\u201C", currentRoast, "\u201D"] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: handleGenerateRoast, disabled: isGeneratingRoast, className: "px-5 py-2.5 bg-[#7D3C46] hover:bg-[#662F38] disabled:opacity-50 text-white text-xs font-medium rounded inline-flex items-center gap-2 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Sparkles, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: isGeneratingRoast ? 'Writing...' : 'Write Another Roast' })] })] }))] }));
};
exports.GamesSection = GamesSection;
