"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CosmicBeatGameModal = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const lucide_react_1 = require("lucide-react");
const canvas_confetti_1 = __importDefault(require("canvas-confetti"));
const audioEngine_1 = require("../../utils/audioEngine");
const beatCatcherGame_1 = require("../../utils/beatCatcherGame");
const FirebaseProvider_1 = require("../FirebaseProvider");
const firebase_1 = require("../../firebase");
const LANE_KEYS = ['D', 'F', 'J', 'K'];
const LANE_COLORS = ['#38bdf8', '#a855f7', '#fbbf24', '#f43f5e'];
const LANE_FREQ = [261.63, 329.63, 392.0, 523.25];
const CosmicBeatGameModal = ({ onClose, autoStart = false, }) => {
    const { user, isSyncActive } = (0, FirebaseProvider_1.useFirebase)();
    const [bestScore, setBestScore] = (0, react_1.useState)(() => {
        try {
            return Number(localStorage.getItem('slappy_cosmic_beat_best') || 0);
        }
        catch {
            return 0;
        }
    });
    const [isMuted, setIsMuted] = (0, react_1.useState)(false);
    const [hudState, setHudState] = (0, react_1.useState)(() => (0, beatCatcherGame_1.createInitialBeatState)(bestScore, autoStart));
    const stateRef = (0, react_1.useRef)(hudState);
    const particlesRef = (0, react_1.useRef)([]);
    const canvasRef = (0, react_1.useRef)(null);
    const audioCtxRef = (0, react_1.useRef)(null);
    const scoreSubmittedRef = (0, react_1.useRef)(false);
    // Sync document.body.dataset.state so gameplay states are deterministically inspectable
    (0, react_1.useEffect)(() => {
        document.body.dataset.state = hudState.phase;
        return () => {
            delete document.body.dataset.state;
        };
    }, [hudState.phase]);
    // Persist high score & optionally save to Firestore on gameover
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
                }).catch(() => {
                    // Non-blocking score sync
                });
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
            gain.gain.setValueAtTime(0.16, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + dur);
        }
        catch {
            // AudioContext unavailable in headless environment
        }
    }, [isMuted]);
    const spawnBurst = (0, react_1.useCallback)((lane, color) => {
        const canvas = canvasRef.current;
        const width = canvas?.width || 480;
        const height = canvas?.height || 520;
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
    const handleStart = (0, react_1.useCallback)(() => {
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
            spawnBurst(lane, '#f43f5e');
        }
        else {
            playSynthTone(150, 'sine', 0.06);
        }
    }, [playSynthTone, spawnBurst]);
    // Keyboard bindings
    (0, react_1.useEffect)(() => {
        const onKeyDown = (e) => {
            const key = e.key.toUpperCase();
            if (key === 'M') {
                e.preventDefault();
                setIsMuted((prev) => !prev);
                return;
            }
            if (e.key === 'Escape') {
                e.preventDefault();
                if (stateRef.current.phase === 'playing') {
                    handleTogglePause();
                }
                else {
                    onClose();
                }
                return;
            }
            if (key === 'P') {
                e.preventDefault();
                handleTogglePause();
                return;
            }
            if (e.key === ' ' && (stateRef.current.phase === 'title' || stateRef.current.phase === 'gameover')) {
                e.preventDefault();
                handleStart();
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
    }, [handleLaneTrigger, handleStart, handleTogglePause, onClose]);
    // Core fixed-clamped rAF render & simulation loop
    (0, react_1.useEffect)(() => {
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
            // Step particles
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
            // Render Canvas
            const canvas = canvasRef.current;
            const ctx = canvas?.getContext('2d');
            if (canvas && ctx) {
                const w = canvas.width;
                const h = canvas.height;
                const st = stateRef.current;
                ctx.save();
                if (st.trauma > 0.01) {
                    const shake = st.trauma * 7;
                    ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
                }
                // Background
                const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
                bgGrad.addColorStop(0, '#070411');
                bgGrad.addColorStop(1, '#120824');
                ctx.fillStyle = bgGrad;
                ctx.fillRect(0, 0, w, h);
                // 4 Lanes
                const laneW = w / 4;
                const hitY = h * beatCatcherGame_1.HIT_LINE_Y;
                for (let i = 0; i < 4; i++) {
                    const flash = st.activeLaneFlash[i];
                    if (flash > 0) {
                        ctx.fillStyle = LANE_COLORS[i] + Math.round(flash * 55).toString(16).padStart(2, '0');
                        ctx.fillRect(i * laneW, 0, laneW, h);
                    }
                    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(i * laneW, 0);
                    ctx.lineTo(i * laneW, h);
                    ctx.stroke();
                    // Receptor target ring at hit line
                    ctx.strokeStyle = LANE_COLORS[i];
                    ctx.lineWidth = 2.5;
                    ctx.beginPath();
                    ctx.arc(i * laneW + laneW / 2, hitY, 20 + flash * 4, 0, Math.PI * 2);
                    ctx.stroke();
                }
                // Hit baseline
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(0, hitY);
                ctx.lineTo(w, hitY);
                ctx.stroke();
                // Falling Beat Notes
                for (const note of st.notes) {
                    const cx = note.lane * laneW + laneW / 2;
                    const cy = note.y * h;
                    ctx.save();
                    if (note.kind === 'glitch') {
                        ctx.fillStyle = '#ef4444';
                        ctx.strokeStyle = '#fecaca';
                        ctx.lineWidth = 2;
                        ctx.beginPath();
                        ctx.moveTo(cx, cy - 16);
                        ctx.lineTo(cx + 16, cy);
                        ctx.lineTo(cx, cy + 16);
                        ctx.lineTo(cx - 16, cy);
                        ctx.closePath();
                        ctx.fill();
                        ctx.stroke();
                    }
                    else {
                        ctx.fillStyle = note.kind === 'golden' ? '#fbbf24' : LANE_COLORS[note.lane];
                        ctx.strokeStyle = '#ffffff';
                        ctx.lineWidth = 2;
                        ctx.beginPath();
                        ctx.arc(cx, cy, note.kind === 'golden' ? 17 : 15, 0, Math.PI * 2);
                        ctx.fill();
                        ctx.stroke();
                    }
                    ctx.restore();
                }
                // Hit burst particles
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
    }, [playSynthTone]);
    const accuracy = (0, beatCatcherGame_1.calculateBeatAccuracy)(hudState.hits, hudState.misses);
    return ((0, jsx_runtime_1.jsx)("div", { className: "fixed inset-0 z-[80] isolate flex items-center justify-center p-3 sm:p-6 bg-black/85", children: (0, jsx_runtime_1.jsxs)("div", { className: "relative z-10 isolate w-full max-w-xl flex flex-col cyber-hud-elevated bg-[#090514] border-cyan-400/50 rounded-2xl shadow-2xl overflow-hidden", children: [(0, jsx_runtime_1.jsx)("div", { className: "cyber-corner-tl" }), (0, jsx_runtime_1.jsx)("div", { className: "cyber-corner-br" }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between px-4 py-2.5 border-b border-cyan-500/20 bg-black/60", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-3 font-mono tabular-nums", children: [(0, jsx_runtime_1.jsxs)("div", { className: "text-xs font-black text-amber-300", children: ["SCORE ", (0, jsx_runtime_1.jsx)("span", { className: "text-white text-sm ml-1", children: hudState.score })] }), (0, jsx_runtime_1.jsxs)("div", { className: "text-xs font-bold text-cyan-300", children: [hudState.combo, "x"] }), (0, jsx_runtime_1.jsx)("div", { className: "flex items-center gap-1", "aria-label": "Vitality", children: Array.from({ length: hudState.maxVitality }).map((_, idx) => ((0, jsx_runtime_1.jsx)("span", { className: `w-2.5 h-2.5 rounded-full transition-colors ${idx < hudState.vitality ? 'bg-rose-500 shadow-[0_0_8px_#f43f5e]' : 'bg-slate-800'}` }, idx))) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-1.5", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setIsMuted((prev) => !prev), "aria-label": isMuted ? 'Unmute audio (M)' : 'Mute audio (M)', className: "p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:text-white cursor-pointer", title: "Toggle Mute (M)", children: isMuted ? (0, jsx_runtime_1.jsx)(lucide_react_1.VolumeX, { size: 14 }) : (0, jsx_runtime_1.jsx)(lucide_react_1.Volume2, { size: 14 }) }), (hudState.phase === 'playing' || hudState.phase === 'paused') && ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: handleTogglePause, "aria-label": hudState.phase === 'paused' ? 'Resume game' : 'Pause game', className: "p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:text-white cursor-pointer", title: "Pause (P)", children: hudState.phase === 'paused' ? (0, jsx_runtime_1.jsx)(lucide_react_1.Play, { size: 14 }) : (0, jsx_runtime_1.jsx)(lucide_react_1.Pause, { size: 14 }) })), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: onClose, "aria-label": "Close Beat Catcher Arcade", className: "p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:text-white cursor-pointer", children: (0, jsx_runtime_1.jsx)(lucide_react_1.X, { size: 14 }) })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "relative w-full aspect-[4/4.2] max-h-[62vh] bg-[#070411]", children: [(0, jsx_runtime_1.jsx)("canvas", { ref: canvasRef, width: 480, height: 500, className: "w-full h-full block" }), hudState.phase === 'playing' && ((0, jsx_runtime_1.jsx)("div", { className: "pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded bg-black/70 border border-white/15 text-[11px] font-mono font-black text-cyan-300", children: hudState.lastJudgeText })), hudState.phase === 'title' && ((0, jsx_runtime_1.jsxs)("div", { className: "absolute inset-0 bg-[#070411]/92 flex flex-col items-center justify-center p-6 text-center space-y-5", children: [(0, jsx_runtime_1.jsxs)("svg", { width: "64", height: "64", viewBox: "0 0 64 64", fill: "none", "aria-hidden": "true", children: [(0, jsx_runtime_1.jsx)("circle", { cx: "32", cy: "32", r: "28", stroke: "#38bdf8", strokeWidth: "3", fill: "#0f172a" }), (0, jsx_runtime_1.jsx)("circle", { cx: "32", cy: "32", r: "14", stroke: "#fbbf24", strokeWidth: "2.5" }), (0, jsx_runtime_1.jsx)("circle", { cx: "32", cy: "32", r: "4", fill: "#f43f5e" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-1.5", children: [(0, jsx_runtime_1.jsx)("h2", { className: "text-2xl font-black font-mono text-white tracking-wider uppercase", children: "COSMIC BEAT CATCHER" }), (0, jsx_runtime_1.jsxs)("p", { className: "text-xs text-slate-300 max-w-xs mx-auto leading-relaxed", children: ["Hit cyan & golden vinyl beats on keys ", (0, jsx_runtime_1.jsx)("span", { className: "font-mono text-cyan-300", children: "[D] [F] [J] [K]" }), " or tap pads below. Avoid red static glitches."] })] }), bestScore > 0 && ((0, jsx_runtime_1.jsxs)("div", { className: "text-xs font-mono text-amber-300 flex items-center gap-1.5", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Trophy, { size: 13 }), (0, jsx_runtime_1.jsxs)("span", { children: ["BEST RECORD: ", bestScore, " PTS"] })] })), (0, jsx_runtime_1.jsx)("button", { type: "button", "data-start": "true", onClick: handleStart, className: "px-7 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono font-black text-sm tracking-wider cursor-pointer shadow-lg transition-transform active:scale-95", children: "START BEAT SESSION" })] })), hudState.phase === 'paused' && ((0, jsx_runtime_1.jsxs)("div", { className: "absolute inset-0 bg-black/80 flex flex-col items-center justify-center p-6 text-center space-y-4", children: [(0, jsx_runtime_1.jsx)("h3", { className: "text-xl font-black font-mono text-white uppercase", children: "PAUSED" }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-3", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: handleTogglePause, className: "px-5 py-2.5 rounded-xl bg-cyan-400 text-slate-950 font-mono font-black text-xs cursor-pointer", children: "RESUME" }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: handleStart, className: "px-5 py-2.5 rounded-xl bg-slate-800 border border-slate-600 text-white font-mono font-bold text-xs cursor-pointer", children: "RESTART" })] })] })), hudState.phase === 'gameover' && ((0, jsx_runtime_1.jsxs)("div", { className: "absolute inset-0 bg-[#090414]/92 flex flex-col items-center justify-center p-6 text-center space-y-4", children: [(0, jsx_runtime_1.jsx)("h3", { className: "text-2xl font-black font-mono text-rose-400 uppercase", children: "SET COMPLETE" }), (0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-3 gap-3 w-full max-w-xs font-mono tabular-nums", children: [(0, jsx_runtime_1.jsxs)("div", { className: "p-2.5 rounded-xl bg-black/60 border border-slate-800", children: [(0, jsx_runtime_1.jsx)("div", { className: "text-[10px] text-slate-400", children: "SCORE" }), (0, jsx_runtime_1.jsx)("div", { className: "text-sm font-black text-white", children: hudState.score })] }), (0, jsx_runtime_1.jsxs)("div", { className: "p-2.5 rounded-xl bg-black/60 border border-slate-800", children: [(0, jsx_runtime_1.jsx)("div", { className: "text-[10px] text-slate-400", children: "MAX COMBO" }), (0, jsx_runtime_1.jsxs)("div", { className: "text-sm font-black text-amber-300", children: [hudState.maxCombo, "x"] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "p-2.5 rounded-xl bg-black/60 border border-slate-800", children: [(0, jsx_runtime_1.jsx)("div", { className: "text-[10px] text-slate-400", children: "ACCURACY" }), (0, jsx_runtime_1.jsxs)("div", { className: "text-sm font-black text-cyan-300", children: [accuracy, "%"] })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "text-xs font-mono text-amber-300", children: ["HIGH SCORE: ", hudState.bestScore, " PTS"] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: handleStart, className: "px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono font-black text-xs flex items-center gap-1.5 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.RotateCcw, { size: 14 }), (0, jsx_runtime_1.jsx)("span", { children: "PLAY AGAIN" })] })] }))] }), (0, jsx_runtime_1.jsx)("div", { className: "grid grid-cols-4 gap-2 p-3 bg-black/75 border-t border-cyan-500/20", children: LANE_KEYS.map((keyLabel, idx) => ((0, jsx_runtime_1.jsxs)("button", { type: "button", onMouseDown: () => handleLaneTrigger(idx), onTouchStart: (e) => {
                            e.preventDefault();
                            handleLaneTrigger(idx);
                        }, className: "py-2.5 rounded-xl font-mono font-black text-xs text-white border transition-transform active:scale-95 cursor-pointer select-none", style: {
                            borderColor: LANE_COLORS[idx],
                            backgroundColor: `${LANE_COLORS[idx]}22`,
                        }, children: ["[", keyLabel, "]"] }, keyLabel))) })] }) }));
};
exports.CosmicBeatGameModal = CosmicBeatGameModal;
