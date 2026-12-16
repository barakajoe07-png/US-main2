"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AtlasSection = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const lucide_react_1 = require("lucide-react");
const canvas_confetti_1 = __importDefault(require("canvas-confetti"));
const dateSpots_1 = require("../../utils/dateSpots");
const editorialMedia_1 = require("../../utils/editorialMedia");
const DESTINATION_PACTS = [
    {
        id: 'pact_1',
        title: 'Electric Camper Van Pacific Road Trip',
        location: 'Big Sur & Highway 1',
        country: 'California, USA',
        pactStory: 'Rent a vintage pastel camper van, pack the portable DJ decks, make zero hotel reservations, and watch the sunset from the cliffs with hot ramen on the tailgate.',
        targetTimeline: 'Summer 2027',
        photoUrl: editorialMedia_1.NANO_BANANA_ART.atlasCoastalVan,
        status: 'LOCKED_IN',
    },
    {
        id: 'pact_2',
        title: 'Late Night Alleyway Ramen & Synth Bars',
        location: 'Shinjuku & Shimokitazawa',
        country: 'Tokyo, Japan',
        pactStory: 'Wandering through neon rainy alleys at midnight, hunting for 6-seat record listening bars, and finding the spiciest noodles in the city.',
        targetTimeline: 'Autumn 2028',
        photoUrl: editorialMedia_1.OUR_PHOTOS.coupleNeonRed,
        status: 'PLANNED',
    },
    {
        id: 'pact_3',
        title: 'Amalfi Coast Cliffside Vespa Run',
        location: 'Positano to Ravello',
        country: 'Italy',
        pactStory: 'Winding through lemon groves overlooking turquoise water, stopping for espresso and fresh focaccia whenever the vibe calls for it.',
        targetTimeline: 'Spring 2029',
        photoUrl: editorialMedia_1.OUR_PHOTOS.flowersSmile,
        status: 'OWED',
    },
];
const AtlasSection = () => {
    const [spots, setSpots] = (0, react_1.useState)(() => {
        try {
            const stored = localStorage.getItem(dateSpots_1.DATE_SPOTS_STORAGE_KEY);
            if (stored)
                return JSON.parse(stored);
        }
        catch { }
        return dateSpots_1.DEFAULT_DATE_SPOTS;
    });
    const [activeTab, setActiveTab] = (0, react_1.useState)('went');
    const [selectedSpot, setSelectedSpot] = (0, react_1.useState)(spots[0] || null);
    // Add Spot Modal
    const [isAddSpotOpen, setIsAddSpotOpen] = (0, react_1.useState)(false);
    // AI Escape Scout
    const [scoutQuery, setScoutQuery] = (0, react_1.useState)('');
    const [scoutResult, setScoutResult] = (0, react_1.useState)(null);
    const [isScouting, setIsScouting] = (0, react_1.useState)(false);
    const handleRunScout = async (e) => {
        e.preventDefault();
        if (!scoutQuery.trim())
            return;
        setIsScouting(true);
        try {
            const res = await fetch('/api/search/discover', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ queryText: scoutQuery }),
            });
            const data = await res.json();
            if (data?.answer)
                setScoutResult(data);
        }
        catch { }
        setIsScouting(false);
    };
    const [newTitle, setNewTitle] = (0, react_1.useState)('');
    const [newNote, setNewNote] = (0, react_1.useState)('');
    const [newCategory, setNewCategory] = (0, react_1.useState)('stargaze');
    const [newLat, setNewLat] = (0, react_1.useState)('34.1347');
    const [newLng, setNewLng] = (0, react_1.useState)('-116.3131');
    const [newVisited, setNewVisited] = (0, react_1.useState)(true);
    const persistSpots = (updated) => {
        setSpots(updated);
        try {
            localStorage.setItem(dateSpots_1.DATE_SPOTS_STORAGE_KEY, JSON.stringify(updated));
        }
        catch { }
    };
    const handleToggleVisited = (spotId) => {
        const updated = spots.map((s) => s.id === spotId ? { ...s, visited: !s.visited } : s);
        persistSpots(updated);
        (0, canvas_confetti_1.default)({
            particleCount: 25,
            spread: 40,
            colors: ['#D9F944', '#1F1B18', '#7D3C46'],
        });
    };
    const handleCreateSpot = (e) => {
        e.preventDefault();
        if (!newTitle.trim())
            return;
        const newS = {
            id: `spot_${Date.now()}`,
            title: newTitle.trim(),
            note: newNote.trim() || 'A beautiful waypoint charted on our map.',
            category: newCategory,
            lat: parseFloat(newLat) || 34.05,
            lng: parseFloat(newLng) || -118.25,
            visited: newVisited,
        };
        persistSpots([newS, ...spots]);
        setIsAddSpotOpen(false);
        setNewTitle('');
        setNewNote('');
    };
    const visitedSpots = spots.filter((s) => s.visited);
    const unvisitedSpots = spots.filter((s) => !s.visited);
    return ((0, jsx_runtime_1.jsx)("div", { className: "min-h-screen w-full max-w-full overflow-x-hidden bg-[#F3EFE6] text-[#141413] py-6 sm:py-10", children: (0, jsx_runtime_1.jsxs)("div", { className: "max-w-7xl mx-auto px-3 sm:px-6 lg:px-10 space-y-10", children: [(0, jsx_runtime_1.jsxs)("div", { className: "border-b-2 border-[#141413] pb-6 flex flex-col md:flex-row md:items-end justify-between gap-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "space-y-2", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center gap-3", children: [(0, jsx_runtime_1.jsx)("span", { className: "text-[10px] font-mono tracking-widest uppercase px-2.5 py-0.5 rounded-full bg-[#141413] text-[#D9F044] font-bold", children: "VOLUME 05 // THE ATLAS" }), (0, jsx_runtime_1.jsx)("span", { className: "text-[10px] font-mono text-[#A84735] tracking-widest uppercase font-bold", children: "FIELD JOURNAL & PACTS" })] }), (0, jsx_runtime_1.jsx)("h1", { className: "font-display text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-[#141413] leading-[0.92]", children: "The Slappy Atlas" }), (0, jsx_runtime_1.jsx)("p", { className: "text-sm text-[#33312B] max-w-xl leading-relaxed font-serif italic", children: "Every coordinate anchored together, and the sacred travel pacts owed for future escapes." })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center gap-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center bg-[#FAF7F2] p-1 border border-[#141413]", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setActiveTab('went'), className: `px-3.5 py-2 text-xs font-mono font-bold flex items-center gap-1.5 pressable cursor-pointer ${activeTab === 'went'
                                                ? 'bg-[#141413] text-[#D9F044]'
                                                : 'text-[#4A423D] hover:text-[#141413] hover:bg-[#EFE9DA]'}`, children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Compass, { size: 13 }), (0, jsx_runtime_1.jsxs)("span", { children: ["Visited (", visitedSpots.length, ")"] })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setActiveTab('owe'), className: `px-3.5 py-2 text-xs font-mono font-bold flex items-center gap-1.5 pressable cursor-pointer ${activeTab === 'owe'
                                                ? 'bg-[#141413] text-[#D9F044]'
                                                : 'text-[#4A423D] hover:text-[#141413] hover:bg-[#EFE9DA]'}`, children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Navigation, { size: 13 }), (0, jsx_runtime_1.jsxs)("span", { children: ["Pacts (", DESTINATION_PACTS.length, ")"] })] })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setIsAddSpotOpen(true), className: "px-4 py-2.5 bg-[#8E3542] hover:bg-[#6c2832] text-white text-xs font-mono font-bold border border-[#141413] flex items-center gap-1.5 pressable cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Plus, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: "Chart Waypoint" })] })] })] }), activeTab === 'went' && ((0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-8 items-start", children: [(0, jsx_runtime_1.jsxs)("div", { className: "lg:col-span-7 space-y-5", children: [(0, jsx_runtime_1.jsxs)("div", { className: "border-2 border-[#171714] bg-[#EBE4D3] p-4 shadow-lg relative overflow-hidden", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between text-[9px] font-mono uppercase tracking-[0.2em] text-[#171714]/70 pb-2 border-b border-[#171714]/25 mb-3", children: [(0, jsx_runtime_1.jsx)("span", { children: "TOPOGRAPHIC SURVEY // SHEET 05" }), (0, jsx_runtime_1.jsx)("span", { children: "RED STRING TRAJECTORY" })] }), (0, jsx_runtime_1.jsxs)("svg", { viewBox: "0 0 600 220", className: "w-full h-44 sm:h-52 bg-[#F4EFE2] border border-[#171714]/40", children: [(0, jsx_runtime_1.jsxs)("g", { fill: "none", stroke: "rgba(23,23,20,0.14)", strokeWidth: "1", children: [(0, jsx_runtime_1.jsx)("path", { d: "M-20,60 Q140,20 260,80 T520,50 T640,90" }), (0, jsx_runtime_1.jsx)("path", { d: "M-20,105 Q120,65 250,115 T500,90 T640,130" }), (0, jsx_runtime_1.jsx)("path", { d: "M-20,150 Q170,110 310,165 T540,135 T640,175" }), (0, jsx_runtime_1.jsx)("ellipse", { cx: "180", cy: "110", rx: "75", ry: "42" }), (0, jsx_runtime_1.jsx)("ellipse", { cx: "180", cy: "110", rx: "45", ry: "24" }), (0, jsx_runtime_1.jsx)("ellipse", { cx: "430", cy: "85", rx: "95", ry: "48" }), (0, jsx_runtime_1.jsx)("ellipse", { cx: "430", cy: "85", rx: "55", ry: "26" }), (0, jsx_runtime_1.jsx)("line", { x1: "150", y1: "0", x2: "150", y2: "220", strokeDasharray: "3 4" }), (0, jsx_runtime_1.jsx)("line", { x1: "300", y1: "0", x2: "300", y2: "220", strokeDasharray: "3 4" }), (0, jsx_runtime_1.jsx)("line", { x1: "450", y1: "0", x2: "450", y2: "220", strokeDasharray: "3 4" }), (0, jsx_runtime_1.jsx)("line", { x1: "0", y1: "110", x2: "600", y2: "110", strokeDasharray: "3 4" })] }), (0, jsx_runtime_1.jsx)("polyline", { fill: "none", stroke: "#D94C36", strokeWidth: "2.2", strokeDasharray: "6 4", points: spots
                                                        .map((_, i) => {
                                                        const px = 70 + ((i * 115) % 470);
                                                        const py = 55 + ((i * 47) % 120);
                                                        return `${px},${py}`;
                                                    })
                                                        .join(' ') }), spots.map((s, i) => {
                                                    const px = 70 + ((i * 115) % 470);
                                                    const py = 55 + ((i * 47) % 120);
                                                    const isSel = selectedSpot?.id === s.id;
                                                    return ((0, jsx_runtime_1.jsxs)("g", { onClick: () => setSelectedSpot(s), className: "cursor-pointer", children: [(0, jsx_runtime_1.jsx)("circle", { cx: px, cy: py, r: isSel ? 9 : 6, fill: isSel ? '#D9F044' : s.visited ? '#D94C36' : '#171714', stroke: "#171714", strokeWidth: "2" }), (0, jsx_runtime_1.jsx)("text", { x: px + 10, y: py + 3, fontSize: "9", fontFamily: "JetBrains Mono, monospace", fontWeight: "bold", fill: "#171714", children: s.title.slice(0, 18) })] }, s.id));
                                                })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "text-[10px] font-mono text-[#8A8078] uppercase tracking-wider", children: ["CHARTED BOARDING PASSES // ", visitedSpots.length, " VISITED"] }), spots.map((spot, idx) => {
                                    const meta = dateSpots_1.SPOT_CATEGORY_META[spot.category];
                                    const isSelected = selectedSpot?.id === spot.id;
                                    return ((0, jsx_runtime_1.jsxs)("div", { onClick: () => setSelectedSpot(spot), className: `relative p-5 border-2 transition-[border-color,box-shadow] duration-200 cursor-pointer group flex flex-col justify-between space-y-3 border-l-8 pressable ${isSelected
                                            ? 'bg-[#FAF7F2] border-[#171714] border-l-[#D94C36] shadow-lg'
                                            : 'bg-[#FAF7F2] border-[#171714]/40 border-l-[#171714] hover:border-[#171714]'}`, children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between text-[10px] font-mono border-b border-dashed border-[#171714]/30 pb-2", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsxs)("span", { className: "px-1.5 py-0.5 bg-[#171714] text-[#D9F044] font-bold", children: ["PASS #", String(idx + 1).padStart(2, '0')] }), (0, jsx_runtime_1.jsx)("span", { className: "font-semibold uppercase text-[#5C534D]", children: meta.label })] }), (0, jsx_runtime_1.jsxs)("span", { className: "text-[#8A8078]", children: [spot.lat.toFixed(4), "\u00B0N, ", spot.lng.toFixed(4), "\u00B0W"] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-1", children: [(0, jsx_runtime_1.jsx)("h3", { className: "font-display text-xl font-bold text-[#1F1B18] group-hover:text-[#D94C36] transition-colors", children: spot.title }), (0, jsx_runtime_1.jsx)("p", { className: "text-xs text-[#5C534D] leading-relaxed font-serif italic", children: spot.note })] }), (0, jsx_runtime_1.jsxs)("div", { className: "pt-2 border-t border-dashed border-[#171714]/25 flex items-center justify-between text-xs font-mono", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: (e) => {
                                                            e.stopPropagation();
                                                            handleToggleVisited(spot.id);
                                                        }, className: `flex items-center gap-1.5 px-2.5 py-1 border border-[#171714] text-[10px] font-bold cursor-pointer ${spot.visited
                                                            ? 'bg-[#2E6648] text-white'
                                                            : 'bg-white text-[#171714] hover:bg-[#D9F044]'}`, children: [(0, jsx_runtime_1.jsx)(lucide_react_1.CheckCircle2, { size: 11 }), (0, jsx_runtime_1.jsx)("span", { children: spot.visited ? 'STAMPED VISITED' : 'MARK VISITED' })] }), (0, jsx_runtime_1.jsxs)("a", { href: `https://www.google.com/maps/search/?api=1&query=${spot.lat},${spot.lng}`, target: "_blank", rel: "noreferrer", onClick: (e) => e.stopPropagation(), className: "text-[#171714] hover:text-[#D94C36] flex items-center gap-1 text-[11px] font-bold", children: [(0, jsx_runtime_1.jsx)("span", { children: "MAPS" }), (0, jsx_runtime_1.jsx)(lucide_react_1.ExternalLink, { size: 11 })] })] })] }, spot.id));
                                })] }), (0, jsx_runtime_1.jsx)("div", { className: "lg:col-span-5 sticky top-24 space-y-6", children: selectedSpot ? ((0, jsx_runtime_1.jsxs)("div", { className: "p-6 bg-[#141413] text-[#FAF7F2] border-2 border-[#171714] shadow-xl space-y-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between text-xs font-mono", children: [(0, jsx_runtime_1.jsx)("span", { className: "text-[#D9F944] uppercase tracking-wider", children: "WAYPOINT DETAILS" }), (0, jsx_runtime_1.jsx)("span", { className: "text-white/50", children: selectedSpot.id })] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-2", children: [(0, jsx_runtime_1.jsx)("h3", { className: "font-display text-2xl sm:text-3xl font-bold text-white", children: selectedSpot.title }), (0, jsx_runtime_1.jsxs)("p", { className: "text-xs font-mono text-white/60", children: ["LAT ", selectedSpot.lat, "\u00B0 / LON ", selectedSpot.lng, "\u00B0"] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "relative h-48 overflow-hidden bg-neutral-900 border border-white/20", children: [(0, jsx_runtime_1.jsx)("img", { src: selectedSpot.category === 'stargaze'
                                                    ? editorialMedia_1.NANO_BANANA_ART.soundStargaze
                                                    : selectedSpot.category === 'munchies'
                                                        ? editorialMedia_1.NANO_BANANA_ART.soundCyberRave
                                                        : editorialMedia_1.NANO_BANANA_ART.atlasCoastalVan, alt: selectedSpot.title, className: "w-full h-full object-cover" }), (0, jsx_runtime_1.jsx)("div", { className: "absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/60 backdrop-blur-md text-[10px] font-mono text-white", children: "ARCHIVAL FIELD NOTE" })] }), (0, jsx_runtime_1.jsx)("p", { className: "text-xs sm:text-sm text-white/80 leading-relaxed font-sans", children: selectedSpot.note }), (0, jsx_runtime_1.jsxs)("div", { className: "pt-2 border-t border-white/10 flex items-center justify-between text-xs font-mono", children: [(0, jsx_runtime_1.jsxs)("span", { className: "text-white/60", children: ["STATUS: ", selectedSpot.visited ? 'CONQUERED' : 'UNEXPLORED'] }), (0, jsx_runtime_1.jsxs)("a", { href: `https://www.google.com/maps/search/?api=1&query=${selectedSpot.lat},${selectedSpot.lng}`, target: "_blank", rel: "noreferrer", className: "px-3 py-1.5 rounded bg-[#D9F944] text-[#1F1B18] font-bold hover:bg-white transition-colors flex items-center gap-1.5", children: [(0, jsx_runtime_1.jsx)("span", { children: "OPEN MAPS" }), (0, jsx_runtime_1.jsx)(lucide_react_1.ExternalLink, { size: 12 })] })] })] })) : ((0, jsx_runtime_1.jsx)("div", { className: "p-8 bg-[#FAF7F2] border border-[#141413]/30 text-center text-xs font-mono text-[#827C70]", children: "Select a waypoint from the left to inspect coordinates and field notes." })) })] })), activeTab === 'owe' && ((0, jsx_runtime_1.jsxs)("div", { className: "space-y-6", children: [(0, jsx_runtime_1.jsx)("div", { className: "text-[10px] font-mono text-[#827C70] uppercase tracking-wider", children: "OFFICIAL BUCKET LIST PACTS // NON-NEGOTIABLE ESCAPES" }), (0, jsx_runtime_1.jsx)("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-6", children: DESTINATION_PACTS.map((pact) => ((0, jsx_runtime_1.jsxs)("div", { className: "p-5 bg-[#FAF7F2] border-2 border-[#141413] shadow-[0_12px_28px_-14px_rgba(20,20,19,0.3)] flex flex-col justify-between space-y-5 group transition-colors duration-200", children: [(0, jsx_runtime_1.jsxs)("div", { className: "space-y-4", children: [(0, jsx_runtime_1.jsxs)("div", { className: "relative h-48 overflow-hidden bg-neutral-900 border border-[#141413]", children: [(0, jsx_runtime_1.jsx)("img", { src: pact.photoUrl, alt: pact.title, className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ease-out" }), (0, jsx_runtime_1.jsx)("div", { className: "absolute top-2 right-2 px-2 py-0.5 bg-[#141413] text-[9px] font-mono font-bold text-[#D9F044] border border-white/20", children: pact.status })] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-1", children: [(0, jsx_runtime_1.jsxs)("div", { className: "text-[10px] font-mono uppercase text-[#A84735] font-bold", children: [pact.location, " \u00B7 ", pact.country] }), (0, jsx_runtime_1.jsx)("h3", { className: "font-display text-xl font-bold text-[#141413]", children: pact.title }), (0, jsx_runtime_1.jsx)("p", { className: "text-xs text-[#33312B] leading-relaxed font-serif italic pt-1", children: pact.pactStory })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "pt-3 border-t border-dashed border-[#141413]/30 flex items-center justify-between text-xs font-mono", children: [(0, jsx_runtime_1.jsxs)("span", { className: "text-[#827C70]", children: ["TARGET: ", pact.targetTimeline] }), (0, jsx_runtime_1.jsx)("span", { className: "font-bold text-[#141413] group-hover:text-[#A84735]", children: "PACT RATIFIED \u2197" })] })] }, pact.id))) }), (0, jsx_runtime_1.jsxs)("div", { className: "p-6 bg-[#141413] text-[#F3EFE6] border-2 border-[#141413] shadow-xl space-y-4", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/15 pb-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2 text-xs font-mono text-[#D9F044] uppercase font-bold tracking-widest", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Sparkles, { size: 14 }), (0, jsx_runtime_1.jsx)("span", { children: "AI ESCAPE SCOUT" })] }), (0, jsx_runtime_1.jsx)("span", { className: "text-[10px] font-mono text-white/55", children: "GROUNDED WITH GOOGLE SEARCH" })] }), (0, jsx_runtime_1.jsxs)("form", { onSubmit: handleRunScout, className: "flex flex-col sm:flex-row gap-2.5", children: [(0, jsx_runtime_1.jsxs)("div", { className: "relative flex-1", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Search, { size: 14, className: "absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" }), (0, jsx_runtime_1.jsx)("input", { type: "text", value: scoutQuery, onChange: (e) => setScoutQuery(e.target.value), placeholder: "e.g. stargazing overlooks or late night dessert near Big Sur", className: "w-full pl-9 pr-4 py-2.5 bg-white/10 border border-white/25 text-sm text-white placeholder-white/45 focus:outline-none focus:border-[#D9F044]" })] }), (0, jsx_runtime_1.jsx)("button", { type: "submit", disabled: isScouting, className: "px-5 py-2.5 bg-[#D9F044] hover:bg-white text-[#141413] text-xs font-mono font-bold pressable cursor-pointer shrink-0 border border-[#D9F044]", children: isScouting ? 'SCOUTING...' : 'SCOUT SPOTS' })] }), scoutResult && ((0, jsx_runtime_1.jsxs)("div", { className: "p-4 bg-white/5 border border-white/15 space-y-3 text-sm text-white/90", children: [(0, jsx_runtime_1.jsx)("div", { className: "whitespace-pre-line leading-relaxed", children: scoutResult.answer }), scoutResult.sources && scoutResult.sources.length > 0 && ((0, jsx_runtime_1.jsx)("div", { className: "pt-2 border-t border-white/10 flex flex-wrap gap-2 text-[11px] font-mono", children: scoutResult.sources.map((src) => ((0, jsx_runtime_1.jsxs)("a", { href: src.uri, target: "_blank", rel: "noreferrer", className: "px-2.5 py-1 bg-white/10 hover:bg-[#D9F044] hover:text-[#141413] text-[#D9F044] flex items-center gap-1 transition-colors", children: [(0, jsx_runtime_1.jsx)("span", { className: "truncate max-w-[180px]", children: src.title }), (0, jsx_runtime_1.jsx)(lucide_react_1.ExternalLink, { size: 10 })] }, src.uri))) }))] }))] })] })), isAddSpotOpen && ((0, jsx_runtime_1.jsx)("div", { role: "dialog", "aria-modal": "true", className: "fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4", onClick: () => setIsAddSpotOpen(false), children: (0, jsx_runtime_1.jsxs)("div", { onClick: (e) => e.stopPropagation(), className: "max-w-md w-full bg-[#FAF7F2] border-2 border-[#141413] shadow-2xl p-6 sm:p-8 space-y-6 text-[#141413] dialog-enter", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between border-b border-[#141413]/25 pb-4", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("div", { className: "text-[10px] font-mono uppercase tracking-widest text-[#A84735] font-bold", children: "CARTOGRAPHY RECORD" }), (0, jsx_runtime_1.jsx)("h3", { className: "font-display text-2xl font-bold", children: "Chart a New Waypoint" })] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setIsAddSpotOpen(false), className: "p-2 border border-[#141413]/20 text-[#827C70] hover:text-[#141413] cursor-pointer", children: (0, jsx_runtime_1.jsx)(lucide_react_1.X, { size: 18 }) })] }), (0, jsx_runtime_1.jsxs)("form", { onSubmit: handleCreateSpot, className: "space-y-4 text-xs font-mono", children: [(0, jsx_runtime_1.jsxs)("div", { className: "space-y-1", children: [(0, jsx_runtime_1.jsx)("label", { className: "text-[#827C70] uppercase text-[10px] font-bold", children: "Location / Waypoint Name" }), (0, jsx_runtime_1.jsx)("input", { type: "text", required: true, placeholder: "e.g. Coastal Clifftop Stargazing Pullout", value: newTitle, onChange: (e) => setNewTitle(e.target.value), className: "w-full px-3 py-2 border border-[#141413]/35 bg-white text-xs focus:outline-none focus:border-[#A84735]" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-1", children: [(0, jsx_runtime_1.jsx)("label", { className: "text-[#827C70] uppercase text-[10px] font-bold", children: "Field Notes & Memory" }), (0, jsx_runtime_1.jsx)("textarea", { rows: 3, placeholder: "Why this place is iconic for us...", value: newNote, onChange: (e) => setNewNote(e.target.value), className: "w-full px-3 py-2 border border-[#141413]/35 bg-white text-xs focus:outline-none focus:border-[#A84735]" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-2 gap-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "space-y-1", children: [(0, jsx_runtime_1.jsx)("label", { className: "text-[#827C70] uppercase text-[10px] font-bold", children: "Latitude" }), (0, jsx_runtime_1.jsx)("input", { type: "text", value: newLat, onChange: (e) => setNewLat(e.target.value), className: "w-full px-3 py-2 border border-[#141413]/35 bg-white text-xs focus:outline-none" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-1", children: [(0, jsx_runtime_1.jsx)("label", { className: "text-[#827C70] uppercase text-[10px] font-bold", children: "Longitude" }), (0, jsx_runtime_1.jsx)("input", { type: "text", value: newLng, onChange: (e) => setNewLng(e.target.value), className: "w-full px-3 py-2 border border-[#141413]/35 bg-white text-xs focus:outline-none" })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-2 gap-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "space-y-1", children: [(0, jsx_runtime_1.jsx)("label", { className: "text-[#827C70] uppercase text-[10px] font-bold", children: "Category" }), (0, jsx_runtime_1.jsxs)("select", { value: newCategory, onChange: (e) => setNewCategory(e.target.value), className: "w-full px-3 py-2 border border-[#141413]/35 bg-white text-xs focus:outline-none", children: [(0, jsx_runtime_1.jsx)("option", { value: "stargaze", children: "Stargaze" }), (0, jsx_runtime_1.jsx)("option", { value: "escape", children: "Road Escape" }), (0, jsx_runtime_1.jsx)("option", { value: "munchies", children: "Late Bites" }), (0, jsx_runtime_1.jsx)("option", { value: "sanctuary", children: "Bed Peace" }), (0, jsx_runtime_1.jsx)("option", { value: "music", children: "Vinyl & Live" })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-1", children: [(0, jsx_runtime_1.jsx)("label", { className: "text-[#827C70] uppercase text-[10px] font-bold", children: "Status" }), (0, jsx_runtime_1.jsxs)("select", { value: newVisited ? 'visited' : 'unvisited', onChange: (e) => setNewVisited(e.target.value === 'visited'), className: "w-full px-3 py-2 border border-[#141413]/35 bg-white text-xs focus:outline-none", children: [(0, jsx_runtime_1.jsx)("option", { value: "visited", children: "Already Visited" }), (0, jsx_runtime_1.jsx)("option", { value: "unvisited", children: "Owed to Each Other" })] })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "pt-4 flex items-center justify-end gap-3 border-t border-[#141413]/25", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setIsAddSpotOpen(false), className: "px-4 py-2 border border-[#141413]/30 hover:bg-white text-xs font-mono font-bold cursor-pointer pressable", children: "Cancel" }), (0, jsx_runtime_1.jsx)("button", { type: "submit", className: "px-5 py-2 bg-[#141413] hover:bg-[#8E3542] text-white text-xs font-mono font-bold pressable cursor-pointer", children: "Chart on Atlas" })] })] })] }) }))] }) }));
};
exports.AtlasSection = AtlasSection;
