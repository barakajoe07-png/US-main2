"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MusicModal = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const lucide_react_1 = require("lucide-react");
const audioEngine_1 = require("../../utils/audioEngine");
const MusicModal = ({ isOpen, onClose, currentMode, onSetLoftMode, isPlaying, onTogglePlay, activeTrackId, onSelectTrack, }) => {
    const [volume, setVolume] = (0, react_1.useState)(audioEngine_1.audioEngine.getVolume());
    const [isMuted, setIsMuted] = (0, react_1.useState)(audioEngine_1.audioEngine.getIsMuted());
    const handleVolumeChange = (e) => {
        const val = parseFloat(e.target.value);
        setVolume(val);
        audioEngine_1.audioEngine.setVolume(val);
    };
    const handleToggleMute = () => {
        const nextMuted = !isMuted;
        setIsMuted(nextMuted);
        audioEngine_1.audioEngine.setMute(nextMuted);
    };
    const currentTrack = audioEngine_1.PLAYLIST.find((t) => t.id === activeTrackId) || audioEngine_1.PLAYLIST[0];
    const modes = [
        {
            id: 'chill',
            label: 'Chill Mode',
            desc: 'Soft cobalt blue and warm amber tones, smooth lo-fi beats, relaxed hangout vibe.',
            icon: lucide_react_1.Coffee,
            btnClass: 'clay-btn-blue',
            activeStyle: 'ring-2 ring-blue-300 ring-offset-2 ring-offset-slate-900',
        },
        {
            id: 'turn_up',
            label: 'Turn-Up Mode',
            desc: 'Nightclub rave lasers, ruby red strobe pulses, reactive pulsing speakers.',
            icon: lucide_react_1.Flame,
            btnClass: 'clay-btn-red',
            activeStyle: 'ring-2 ring-rose-300 ring-offset-2 ring-offset-slate-900',
        },
        {
            id: 'late_night',
            label: 'Late-Night Mode',
            desc: 'Deep nighttime sapphire tones, starry city view, quiet and intimate atmosphere.',
            icon: lucide_react_1.Moon,
            btnClass: 'clay-btn-neutral',
            activeStyle: 'ring-2 ring-indigo-400 ring-offset-2 ring-offset-slate-900',
        },
        {
            id: 'chaos',
            label: 'Chaos Mode',
            desc: 'Shifting chromatic colors, zero-gravity floating furniture, quantum glitch grooves.',
            icon: lucide_react_1.Zap,
            btnClass: 'clay-btn-yellow',
            activeStyle: 'ring-2 ring-amber-300 ring-offset-2 ring-offset-slate-900',
        },
    ];
    if (!isOpen)
        return null;
    return ((0, jsx_runtime_1.jsx)("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-4 clay-backdrop", children: (0, jsx_runtime_1.jsxs)("div", { className: "relative w-full max-w-xl clay-surface-elevated overflow-hidden flex flex-col max-h-[88vh]", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between px-6 py-4 border-b border-slate-700/60 bg-slate-900/40", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-3.5", children: [(0, jsx_runtime_1.jsx)("div", { className: "w-11 h-11 clay-btn-yellow flex items-center justify-center text-slate-950 shrink-0", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Disc3, { size: 24, className: isPlaying ? 'animate-spin' : '' }) }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)("h2", { className: "type-heading", children: "DJ Booth & Atmosphere" }), (0, jsx_runtime_1.jsx)("span", { className: "text-slate-500", "aria-hidden": "true", children: "\u00B7" }), (0, jsx_runtime_1.jsx)("span", { className: "type-kicker text-amber-400", children: "Audio Synthesis" })] }), (0, jsx_runtime_1.jsx)("p", { className: "type-meta text-slate-400", children: "Procedural Synth \u00B7 Reactive Loft Lighting \u00B7 Spatial Sound" })] })] }), (0, jsx_runtime_1.jsx)("button", { onClick: onClose, className: "p-2 clay-btn-neutral text-slate-400 hover:text-white cursor-pointer", children: (0, jsx_runtime_1.jsx)(lucide_react_1.X, { size: 17 }) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "p-6 space-y-5 overflow-y-auto", children: [(0, jsx_runtime_1.jsxs)("div", { className: "clay-surface p-4 flex flex-col sm:flex-row items-center justify-between gap-4", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-3.5 w-full sm:w-auto", children: [(0, jsx_runtime_1.jsx)("button", { onClick: onTogglePlay, className: "w-13 h-13 rounded-2xl clay-btn-yellow flex items-center justify-center cursor-pointer shrink-0", "aria-label": isPlaying ? 'Pause music' : 'Play music', children: isPlaying ? (0, jsx_runtime_1.jsx)(lucide_react_1.Pause, { size: 22, className: "fill-current" }) : (0, jsx_runtime_1.jsx)(lucide_react_1.Play, { size: 22, className: "fill-current ml-0.5" }) }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("span", { className: "type-kicker text-amber-400", children: isPlaying ? 'Now Playing' : 'Paused' }), (0, jsx_runtime_1.jsx)("h3", { className: "type-title text-white", children: currentTrack.title }), (0, jsx_runtime_1.jsxs)("p", { className: "type-meta text-slate-400", children: [currentTrack.genre, " ", (0, jsx_runtime_1.jsx)("span", { className: "text-slate-600", children: "\u00B7" }), " ", currentTrack.tempoBpm, " BPM"] })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2.5 w-full sm:w-44 clay-well p-2", children: [(0, jsx_runtime_1.jsx)("button", { onClick: handleToggleMute, className: "text-slate-400 hover:text-white transition-colors cursor-pointer", children: isMuted ? (0, jsx_runtime_1.jsx)(lucide_react_1.VolumeX, { size: 16 }) : (0, jsx_runtime_1.jsx)(lucide_react_1.Volume2, { size: 16 }) }), (0, jsx_runtime_1.jsx)("input", { type: "range", min: "0", max: "1", step: "0.05", value: isMuted ? 0 : volume, onChange: handleVolumeChange, className: "w-full accent-amber-400 cursor-pointer", "aria-label": "Volume slider" })] })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("h3", { className: "type-kicker text-slate-400 mb-2.5", children: "Loft Soundtracks" }), (0, jsx_runtime_1.jsx)("div", { className: "space-y-2.5", children: audioEngine_1.PLAYLIST.map((track) => {
                                        const isCurrent = track.id === activeTrackId;
                                        return ((0, jsx_runtime_1.jsxs)("div", { onClick: () => onSelectTrack(track.id), className: `p-3.5 rounded-2xl flex items-center justify-between transition-all cursor-pointer ${isCurrent
                                                ? 'clay-surface border-blue-500/60 ring-1 ring-blue-500/50'
                                                : 'clay-well hover:bg-slate-900/60'}`, children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsxs)("div", { className: "type-title text-white flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)("span", { children: track.title }), isCurrent && isPlaying && ((0, jsx_runtime_1.jsx)("span", { className: "text-[10px] px-2 py-0.5 rounded-md clay-btn-blue text-white font-mono", children: "Playing" }))] }), (0, jsx_runtime_1.jsx)("p", { className: "type-body text-slate-400 mt-0.5 leading-relaxed", children: track.description })] }), (0, jsx_runtime_1.jsxs)("span", { className: "text-xs font-mono font-bold text-amber-400 shrink-0 ml-3", children: [track.tempoBpm, " BPM"] })] }, track.id));
                                    }) })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("h3", { className: "type-kicker text-slate-400 mb-2.5", children: "Atmosphere Lighting Presets" }), (0, jsx_runtime_1.jsx)("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: modes.map((mode) => {
                                        const Icon = mode.icon;
                                        const isActive = currentMode === mode.id;
                                        return ((0, jsx_runtime_1.jsxs)("button", { onClick: () => onSetLoftMode(mode.id), className: `p-4 text-left cursor-pointer transition-all ${mode.btnClass} ${isActive ? mode.activeStyle : 'opacity-85 hover:opacity-100'}`, children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2 mb-1.5", children: [(0, jsx_runtime_1.jsx)(Icon, { size: 17 }), (0, jsx_runtime_1.jsx)("span", { className: "type-title text-current", children: mode.label })] }), (0, jsx_runtime_1.jsx)("p", { className: "text-[11px] leading-relaxed opacity-90", children: mode.desc })] }, mode.id));
                                    }) })] })] })] }) }));
};
exports.MusicModal = MusicModal;
