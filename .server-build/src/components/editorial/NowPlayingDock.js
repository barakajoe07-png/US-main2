"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NowPlayingDock = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const lucide_react_1 = require("lucide-react");
const audioEngine_1 = require("../../utils/audioEngine");
const NowPlayingDock = ({ currentTrack, isPlayingMusic, onToggleMusic, onSelectTrack, onOpenSoundSection, }) => {
    const [isMinimized, setIsMinimized] = (0, react_1.useState)(false);
    const [isMuted, setIsMuted] = (0, react_1.useState)(false);
    const handleNextTrack = (e) => {
        e.stopPropagation();
        const curIdx = audioEngine_1.PLAYLIST.findIndex((t) => t.id === currentTrack.id);
        const nextIdx = (curIdx + 1) % audioEngine_1.PLAYLIST.length;
        onSelectTrack(audioEngine_1.PLAYLIST[nextIdx].id);
    };
    const handleToggleMute = (e) => {
        e.stopPropagation();
        const nextMute = !isMuted;
        setIsMuted(nextMute);
        audioEngine_1.audioEngine.setVolume(nextMute ? 0 : 0.55);
    };
    return ((0, jsx_runtime_1.jsx)("aside", { "aria-label": "Persistent Soundtrack Instrument", className: "fixed bottom-3 right-3 sm:bottom-4 sm:right-4 z-40 max-w-[calc(100vw-24px)] sm:max-w-[320px] w-auto pressable", style: { bottom: 'max(12px, env(safe-area-inset-bottom))' }, children: isMinimized ? ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setIsMinimized(false), className: "flex items-center gap-2 px-3 py-2 rounded-full bg-[#171714] text-[#F0EBDD] border border-[#393832] shadow-xl hover:border-[#D9F044] pressable cursor-pointer group", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Disc3, { size: 14, className: `text-[#D9F044] shrink-0 ${isPlayingMusic ? 'animate-spin [animation-duration:2.5s]' : ''}` }), (0, jsx_runtime_1.jsx)("span", { className: "font-mono text-[10px] tracking-wider uppercase truncate max-w-[140px]", children: isPlayingMusic ? currentTrack.title : 'RADIO: PAUSED' }), (0, jsx_runtime_1.jsx)(lucide_react_1.ChevronUp, { size: 12, className: "text-[#BEB4A4] group-hover:text-white" })] })) : (
        /* Full Compact Broadcast Instrument */
        (0, jsx_runtime_1.jsxs)("div", { className: "p-2.5 sm:p-3 bg-[#141413]/95 backdrop-blur-md border border-[#141413] text-[#F3EFE6] shadow-2xl space-y-2 w-full sm:w-[310px] dialog-enter", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between gap-2.5", children: [(0, jsx_runtime_1.jsxs)("div", { onClick: onOpenSoundSection, className: "w-10 h-10 rounded-full bg-[#0D0C0B] border border-white/20 flex items-center justify-center shrink-0 cursor-pointer shadow-md group relative", title: "Open The Sound archive", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Disc3, { size: 18, className: `text-[#D9F044] transition-transform duration-200 group-hover:scale-110 ${isPlayingMusic ? 'animate-spin [animation-duration:3s]' : ''}` }), (0, jsx_runtime_1.jsx)("span", { className: `absolute top-0 right-0 w-2 h-2 rounded-full border border-[#171714] ${isPlayingMusic ? 'bg-[#D9F044]' : 'bg-[#BEB4A4]'}` })] }), (0, jsx_runtime_1.jsxs)("div", { onClick: onOpenSoundSection, className: "min-w-0 flex-1 cursor-pointer group", children: [(0, jsx_runtime_1.jsxs)("div", { className: "text-[8px] font-mono tracking-widest text-[#BEB4A4] uppercase flex items-center gap-1.5", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Radio, { size: 9, className: isPlayingMusic ? 'text-[#D9F044]' : 'text-[#BEB4A4]' }), (0, jsx_runtime_1.jsx)("span", { children: "VOL. 02 // BROADCAST" })] }), (0, jsx_runtime_1.jsx)("div", { className: "font-display text-sm font-bold truncate text-[#F0EBDD] group-hover:text-[#D9F044] transition-colors leading-tight", children: currentTrack.title }), (0, jsx_runtime_1.jsxs)("div", { className: "text-[9px] font-mono text-[#BEB4A4] truncate", children: [currentTrack.genre, " \u00B7 ", currentTrack.tempoBpm, " BPM"] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-1 shrink-0", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: onToggleMusic, className: "w-7 h-7 rounded-full bg-[#F0EBDD] text-[#171714] hover:bg-[#D9F044] flex items-center justify-center transition-colors cursor-pointer", "aria-label": isPlayingMusic ? 'Pause track' : 'Play track', children: isPlayingMusic ? (0, jsx_runtime_1.jsx)(lucide_react_1.Pause, { size: 11 }) : (0, jsx_runtime_1.jsx)(lucide_react_1.Play, { size: 11, className: "ml-0.5" }) }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: handleNextTrack, className: "p-1 text-[#BEB4A4] hover:text-white transition-colors cursor-pointer", title: "Next track", children: (0, jsx_runtime_1.jsx)(lucide_react_1.SkipForward, { size: 12 }) }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: handleToggleMute, className: "p-1 text-[#BEB4A4] hover:text-white transition-colors cursor-pointer", title: isMuted ? 'Unmute' : 'Mute', children: isMuted ? (0, jsx_runtime_1.jsx)(lucide_react_1.VolumeX, { size: 12 }) : (0, jsx_runtime_1.jsx)(lucide_react_1.Volume2, { size: 12 }) }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setIsMinimized(true), className: "p-1 text-[#BEB4A4] hover:text-white transition-colors cursor-pointer", title: "Minimize player", "aria-label": "Minimize player", children: (0, jsx_runtime_1.jsx)(lucide_react_1.ChevronDown, { size: 12 }) })] })] }), isPlayingMusic && ((0, jsx_runtime_1.jsx)("div", { className: "flex items-end gap-0.5 h-1.5 px-0.5 border-t border-white/10 pt-1", children: [...Array(16)].map((_, i) => ((0, jsx_runtime_1.jsx)("div", { className: "flex-1 bg-[#D9F044] rounded-t animate-pulse", style: {
                            height: `${Math.max(25, (i * 29) % 100)}%`,
                            animationDuration: `${0.35 + (i % 4) * 0.12}s`,
                        } }, i))) }))] })) }));
};
exports.NowPlayingDock = NowPlayingDock;
