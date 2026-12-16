"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UniverseMapModal = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const react_google_maps_1 = require("@vis.gl/react-google-maps");
const lucide_react_1 = require("lucide-react");
const canvas_confetti_1 = __importDefault(require("canvas-confetti"));
const audioEngine_1 = require("../../utils/audioEngine");
const dateSpots_1 = require("../../utils/dateSpots");
const FirebaseProvider_1 = require("../FirebaseProvider");
const firebase_1 = require("../../firebase");
const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
const SpotMarker = ({ spot, isSelected, onSelect, onCloseInfo, onToggleVisited, onDelete, }) => {
    const [markerRef, marker] = (0, react_google_maps_1.useAdvancedMarkerRef)();
    const meta = dateSpots_1.SPOT_CATEGORY_META[spot.category] || dateSpots_1.SPOT_CATEGORY_META.stargaze;
    return ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)(react_google_maps_1.AdvancedMarker, { ref: markerRef, position: { lat: spot.lat, lng: spot.lng }, title: spot.title, onClick: () => onSelect(spot.id), children: (0, jsx_runtime_1.jsx)(react_google_maps_1.Pin, { background: spot.visited ? '#10b981' : meta.color, borderColor: spot.visited ? '#6ee7b7' : meta.borderColor, glyphColor: "#0f172a", scale: isSelected ? 1.25 : 1.05 }) }), isSelected && marker && ((0, jsx_runtime_1.jsx)(react_google_maps_1.InfoWindow, { anchor: marker, maxWidth: 260, onCloseClick: onCloseInfo, children: (0, jsx_runtime_1.jsxs)("div", { className: "p-1 text-slate-900 space-y-1.5 font-sans", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between gap-2", children: [(0, jsx_runtime_1.jsx)("span", { className: "text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-900 text-white", children: meta.label }), (0, jsx_runtime_1.jsx)("span", { className: "text-[10px] font-semibold text-slate-500", children: spot.visited ? 'Visited ✓' : 'Wishlist' })] }), (0, jsx_runtime_1.jsx)("h4", { className: "font-bold text-sm text-slate-950 leading-snug", children: spot.title }), (0, jsx_runtime_1.jsx)("p", { className: "text-xs text-slate-700 leading-relaxed", children: spot.note }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between gap-2 pt-1.5 border-t border-slate-200", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => onToggleVisited(spot), className: "px-2 py-1 rounded text-[11px] font-bold bg-emerald-600 text-white hover:bg-emerald-500 cursor-pointer", children: spot.visited ? 'Mark Wishlist' : 'Mark Visited' }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => onDelete(spot.id), className: "px-2 py-1 rounded text-[11px] font-bold bg-rose-100 text-rose-700 hover:bg-rose-200 cursor-pointer", children: "Remove" })] })] }) }))] }));
};
const UniverseMapModal = ({ onClose }) => {
    const { user, isSyncActive } = (0, FirebaseProvider_1.useFirebase)();
    const [spots, setSpots] = (0, react_1.useState)(() => {
        try {
            const stored = localStorage.getItem(dateSpots_1.DATE_SPOTS_STORAGE_KEY);
            if (stored) {
                const parsed = JSON.parse(stored);
                if (Array.isArray(parsed) && parsed.length > 0)
                    return parsed;
            }
        }
        catch {
            // Fallback to defaults
        }
        return dateSpots_1.DEFAULT_DATE_SPOTS.map((s) => ({ ...s }));
    });
    const [categoryFilter, setCategoryFilter] = (0, react_1.useState)('all');
    const [selectedSpotId, setSelectedSpotId] = (0, react_1.useState)(spots[0]?.id || null);
    // Pin creation drawer
    const [isAddingPin, setIsAddingPin] = (0, react_1.useState)(false);
    const [newTitle, setNewTitle] = (0, react_1.useState)('');
    const [newNote, setNewNote] = (0, react_1.useState)('');
    const [newCategory, setNewCategory] = (0, react_1.useState)('stargaze');
    const [newLat, setNewLat] = (0, react_1.useState)('34.1184');
    const [newLng, setNewLng] = (0, react_1.useState)('-118.3004');
    // Google Search Grounded Discovery
    const [discoverQuery, setDiscoverQuery] = (0, react_1.useState)('romantic late-night skyline spots & jazz lounges in Los Angeles');
    const [discoverResult, setDiscoverResult] = (0, react_1.useState)(null);
    const [isDiscovering, setIsDiscovering] = (0, react_1.useState)(false);
    // LocalStorage persist
    (0, react_1.useEffect)(() => {
        try {
            localStorage.setItem(dateSpots_1.DATE_SPOTS_STORAGE_KEY, JSON.stringify(spots));
        }
        catch {
            // Ignore quota errors
        }
    }, [spots]);
    // Firestore real-time sync
    (0, react_1.useEffect)(() => {
        if (!isSyncActive || !user)
            return;
        const unsub = (0, firebase_1.subscribeUserDateSpots)(user.uid, (cloudSpots) => {
            if (cloudSpots.length > 0) {
                setSpots(cloudSpots);
            }
        }, (err) => {
            console.warn('Date spots cloud sync notice:', err.message);
        });
        return () => unsub();
    }, [isSyncActive, user]);
    // Escape handler
    (0, react_1.useEffect)(() => {
        const onKeyDown = (e) => {
            if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target?.tagName))
                return;
            if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
            }
        };
        window.addEventListener('keydown', onKeyDown, true);
        return () => window.removeEventListener('keydown', onKeyDown, true);
    }, [onClose]);
    const filteredSpots = (0, react_1.useMemo)(() => (0, dateSpots_1.filterDateSpots)(spots, categoryFilter), [spots, categoryFilter]);
    const handleMapClick = (0, react_1.useCallback)((e) => {
        const latLng = e.detail?.latLng;
        if (!latLng)
            return;
        setNewLat(latLng.lat.toFixed(6));
        setNewLng(latLng.lng.toFixed(6));
        setIsAddingPin(true);
        audioEngine_1.audioEngine.playSfx('pop');
    }, []);
    const handleSaveSpot = async (e) => {
        e.preventDefault();
        const created = (0, dateSpots_1.createDateSpot)({
            title: newTitle,
            note: newNote,
            category: newCategory,
            lat: Number(newLat),
            lng: Number(newLng),
        });
        if (!created)
            return;
        setSpots((prev) => [created, ...prev]);
        setSelectedSpotId(created.id);
        setNewTitle('');
        setNewNote('');
        setIsAddingPin(false);
        audioEngine_1.audioEngine.playSfx('portal');
        (0, canvas_confetti_1.default)({ particleCount: 40, spread: 50, origin: { y: 0.65 } });
        if (isSyncActive && user) {
            await (0, firebase_1.saveDateSpotToFirestore)(user.uid, created);
        }
    };
    const handleToggleVisited = async (spot) => {
        audioEngine_1.audioEngine.playSfx('pop');
        const nextVal = !spot.visited;
        setSpots((prev) => (0, dateSpots_1.toggleDateSpotVisited)(prev, spot.id));
        if (isSyncActive && user) {
            try {
                await (0, firebase_1.toggleDateSpotVisitedInFirestore)(spot.id, nextVal);
            }
            catch {
                // Ignore if seed spot has not yet been written to Firestore
            }
        }
    };
    const handleDeleteSpot = async (spotId) => {
        audioEngine_1.audioEngine.playSfx('pop');
        setSpots((prev) => (0, dateSpots_1.deleteDateSpotById)(prev, spotId));
        if (selectedSpotId === spotId)
            setSelectedSpotId(null);
        if (isSyncActive && user) {
            try {
                await (0, firebase_1.deleteDateSpotInFirestore)(spotId);
            }
            catch {
                // Ignore local-only seed removal
            }
        }
    };
    const handleRunSearchDiscover = async (e) => {
        e.preventDefault();
        if (!discoverQuery.trim() || isDiscovering)
            return;
        setIsDiscovering(true);
        try {
            const res = await fetch('/api/search/discover', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ queryText: discoverQuery }),
            });
            if (res.status === 429) {
                window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
            }
            const data = await res.json();
            setDiscoverResult({
                answer: String(data.answer || ''),
                sources: Array.isArray(data.sources) ? data.sources : [],
            });
            audioEngine_1.audioEngine.playSfx('bell');
        }
        catch {
            setDiscoverResult({
                answer: 'Search Radar could not connect right now. Pin coordinates directly on the map instead!',
                sources: [],
            });
        }
        finally {
            setIsDiscovering(false);
        }
    };
    return ((0, jsx_runtime_1.jsxs)("div", { className: "fixed inset-0 z-[70] isolate flex items-center justify-center p-3 sm:p-6 bg-black/75", children: [(0, jsx_runtime_1.jsx)("div", { className: "absolute inset-0", onClick: onClose }), (0, jsx_runtime_1.jsxs)("div", { className: "relative z-10 isolate w-full max-w-6xl max-h-[93vh] flex flex-col cyber-hud-elevated bg-[#0c0818] border-cyan-400/40 rounded-2xl shadow-2xl overflow-hidden", children: [(0, jsx_runtime_1.jsx)("div", { className: "cyber-corner-tl" }), (0, jsx_runtime_1.jsx)("div", { className: "cyber-corner-br" }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-cyan-500/20 bg-black/50", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-3", children: [(0, jsx_runtime_1.jsx)("div", { className: "w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-400/60 flex items-center justify-center text-cyan-300", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Compass, { size: 18 }) }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)("h2", { className: "text-white text-sm sm:text-base font-black tracking-wide uppercase font-mono", children: "COUPLE WORLD ATLAS & RADAR" }), (0, jsx_runtime_1.jsxs)("span", { className: "text-[10px] font-mono text-cyan-300 px-2 py-0.5 rounded bg-cyan-950/60 border border-cyan-500/30", children: [spots.length, " SPOTS"] }), isSyncActive && ((0, jsx_runtime_1.jsxs)("span", { className: "text-[10px] font-mono text-emerald-300 px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/30 flex items-center gap-1", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Cloud, { size: 10 }), (0, jsx_runtime_1.jsx)("span", { children: "SYNCED" })] }))] }), (0, jsx_runtime_1.jsx)("p", { className: "text-slate-400 text-[11px] font-mono", children: "Click any point on the map to pin a memory or explore live local suggestions" })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => {
                                            setIsAddingPin((prev) => !prev);
                                            audioEngine_1.audioEngine.playSfx('pop');
                                        }, className: "px-3.5 py-1.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-mono font-black flex items-center gap-1.5 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Plus, { size: 14 }), (0, jsx_runtime_1.jsx)("span", { children: isAddingPin ? 'Close Pin Form' : 'Pin New Spot' })] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: onClose, "aria-label": "Close Couple Atlas", className: "w-8 h-8 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-400 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer", children: (0, jsx_runtime_1.jsx)(lucide_react_1.X, { size: 15 }) })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden bg-[#090612]", children: [(0, jsx_runtime_1.jsx)("div", { className: "relative flex-1 min-h-[280px] sm:min-h-[380px] bg-slate-950", children: MAPS_API_KEY ? ((0, jsx_runtime_1.jsx)(react_google_maps_1.APIProvider, { apiKey: MAPS_API_KEY, libraries: ['marker'], children: (0, jsx_runtime_1.jsx)(react_google_maps_1.Map, { mapId: "DEMO_MAP_ID", internalUsageAttributionIds: ['gmp_mcp_codeassist_v1_aistudio'], defaultCenter: { lat: 34.0869, lng: -118.2702 }, defaultZoom: 7, gestureHandling: "greedy", className: "w-full h-full", onClick: handleMapClick, children: filteredSpots.map((spot) => ((0, jsx_runtime_1.jsx)(SpotMarker, { spot: spot, isSelected: selectedSpotId === spot.id, onSelect: (id) => {
                                                setSelectedSpotId(id);
                                                audioEngine_1.audioEngine.playSfx('pop');
                                            }, onCloseInfo: () => setSelectedSpotId(null), onToggleVisited: handleToggleVisited, onDelete: handleDeleteSpot }, spot.id))) }) })) : ((0, jsx_runtime_1.jsxs)("div", { className: "w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-2", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.MapPin, { size: 28, className: "text-amber-400" }), (0, jsx_runtime_1.jsx)("p", { className: "text-sm font-bold text-white", children: "Google Maps Key Unavailable in Current Shell" }), (0, jsx_runtime_1.jsx)("p", { className: "text-xs text-slate-400 max-w-md", children: "You can still browse pinned couple milestones, add coordinates manually, and run Live Search Discovery on the right panel." })] })) }), (0, jsx_runtime_1.jsxs)("aside", { className: "w-full lg:w-[400px] border-t lg:border-t-0 lg:border-l border-slate-800/80 flex flex-col bg-[#0d0919] overflow-y-auto", children: [isAddingPin && ((0, jsx_runtime_1.jsxs)("form", { onSubmit: handleSaveSpot, className: "p-4 border-b border-cyan-500/25 bg-cyan-950/20 space-y-2.5", children: [(0, jsx_runtime_1.jsx)("div", { className: "text-xs font-mono font-black text-cyan-300 uppercase", children: "Pin New Date Spot" }), (0, jsx_runtime_1.jsx)("input", { type: "text", required: true, value: newTitle, onChange: (e) => setNewTitle(e.target.value), placeholder: "Spot name (e.g. Echo Park Swan Boats)", className: "w-full clay-well px-3 py-1.5 text-xs text-white rounded-lg focus:outline-none" }), (0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-3 gap-2", children: [(0, jsx_runtime_1.jsx)("select", { value: newCategory, onChange: (e) => setNewCategory(e.target.value), className: "clay-well px-2 py-1.5 text-xs text-white bg-slate-950 rounded-lg", children: Object.keys(dateSpots_1.SPOT_CATEGORY_META).map((k) => ((0, jsx_runtime_1.jsx)("option", { value: k, children: dateSpots_1.SPOT_CATEGORY_META[k].label }, k))) }), (0, jsx_runtime_1.jsx)("input", { type: "number", step: "0.000001", required: true, value: newLat, onChange: (e) => setNewLat(e.target.value), "aria-label": "Latitude", className: "clay-well px-2 py-1.5 text-xs font-mono text-white rounded-lg" }), (0, jsx_runtime_1.jsx)("input", { type: "number", step: "0.000001", required: true, value: newLng, onChange: (e) => setNewLng(e.target.value), "aria-label": "Longitude", className: "clay-well px-2 py-1.5 text-xs font-mono text-white rounded-lg" })] }), (0, jsx_runtime_1.jsx)("textarea", { required: true, rows: 2, value: newNote, onChange: (e) => setNewNote(e.target.value), placeholder: "Why this spot matters to Mr. & Mrs. Slappy...", className: "w-full clay-well px-3 py-1.5 text-xs text-white rounded-lg focus:outline-none" }), (0, jsx_runtime_1.jsxs)("div", { className: "flex justify-end gap-2", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setIsAddingPin(false), className: "px-3 py-1 text-xs text-slate-400 hover:text-white cursor-pointer", children: "Cancel" }), (0, jsx_runtime_1.jsx)("button", { type: "submit", className: "px-3.5 py-1.5 rounded-lg bg-cyan-400 text-slate-950 font-mono font-black text-xs cursor-pointer", children: "Save Spot" })] })] })), (0, jsx_runtime_1.jsxs)("div", { className: "p-3.5 border-b border-slate-800/80 space-y-2.5", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-1.5 text-xs font-mono font-bold text-amber-300", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Sparkles, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: "LIVE DATE-NIGHT RADAR (WEB GROUNDED)" })] }), (0, jsx_runtime_1.jsxs)("form", { onSubmit: handleRunSearchDiscover, className: "flex items-center gap-1.5", children: [(0, jsx_runtime_1.jsxs)("div", { className: "relative flex-1", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Search, { size: 12, className: "absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" }), (0, jsx_runtime_1.jsx)("input", { type: "text", value: discoverQuery, onChange: (e) => setDiscoverQuery(e.target.value), placeholder: "Find stargazing spots, rooftop eats, live vinyl...", className: "w-full clay-well pl-7 pr-2.5 py-1.5 text-xs text-white rounded-lg focus:outline-none" })] }), (0, jsx_runtime_1.jsx)("button", { type: "submit", disabled: isDiscovering, className: "px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-mono font-black text-xs cursor-pointer shrink-0", children: isDiscovering ? 'Scan...' : 'Find' })] }), discoverResult && ((0, jsx_runtime_1.jsxs)("div", { className: "rounded-xl bg-black/50 border border-amber-500/25 p-2.5 space-y-2 text-xs", children: [(0, jsx_runtime_1.jsx)("p", { className: "text-slate-200 leading-relaxed whitespace-pre-line", children: discoverResult.answer }), discoverResult.sources.length > 0 && ((0, jsx_runtime_1.jsx)("div", { className: "flex flex-wrap gap-1.5 pt-1 border-t border-slate-800", children: discoverResult.sources.map((src) => ((0, jsx_runtime_1.jsxs)("a", { href: src.uri, target: "_blank", rel: "noopener noreferrer", className: "inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-900 border border-slate-700 hover:border-cyan-400 text-[10px] font-mono text-cyan-300", children: [(0, jsx_runtime_1.jsx)("span", { className: "truncate max-w-[160px]", children: src.title }), (0, jsx_runtime_1.jsx)(lucide_react_1.ExternalLink, { size: 9 })] }, src.uri))) }))] }))] }), (0, jsx_runtime_1.jsxs)("div", { className: "p-3.5 space-y-2.5 flex-1", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-1.5 flex-wrap pb-0.5", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setCategoryFilter('all'), className: `px-2 py-1 rounded text-[10px] font-mono font-bold cursor-pointer border ${categoryFilter === 'all'
                                                            ? 'bg-cyan-400 text-slate-950 border-cyan-300'
                                                            : 'bg-slate-900 text-slate-300 border-slate-700'}`, children: ["All (", spots.length, ")"] }), Object.keys(dateSpots_1.SPOT_CATEGORY_META).map((cat) => ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setCategoryFilter(cat), className: `px-2 py-1 rounded text-[10px] font-mono font-bold whitespace-nowrap cursor-pointer border ${categoryFilter === cat
                                                            ? 'bg-cyan-400 text-slate-950 border-cyan-300'
                                                            : 'bg-slate-900 text-slate-300 border-slate-700'}`, children: dateSpots_1.SPOT_CATEGORY_META[cat].label }, cat)))] }), (0, jsx_runtime_1.jsx)("div", { className: "space-y-2", children: filteredSpots.map((spot) => {
                                                    const meta = dateSpots_1.SPOT_CATEGORY_META[spot.category] || dateSpots_1.SPOT_CATEGORY_META.stargaze;
                                                    const isActive = selectedSpotId === spot.id;
                                                    return ((0, jsx_runtime_1.jsxs)("div", { onClick: () => setSelectedSpotId(spot.id), className: `p-3 rounded-xl border cursor-pointer transition-all ${isActive
                                                            ? 'bg-cyan-950/35 border-cyan-400/70'
                                                            : 'bg-slate-900/60 border-slate-800 hover:border-slate-600'}`, children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-start justify-between gap-2", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("div", { className: "text-xs font-bold text-white", children: spot.title }), (0, jsx_runtime_1.jsxs)("div", { className: "text-[10px] font-mono text-slate-400 mt-0.5", children: [meta.label, " \u00B7 ", spot.lat.toFixed(3), ", ", spot.lng.toFixed(3)] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-1 shrink-0", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: (e) => {
                                                                                    e.stopPropagation();
                                                                                    void handleToggleVisited(spot);
                                                                                }, title: spot.visited ? 'Visited' : 'Mark as visited', className: `p-1 rounded cursor-pointer ${spot.visited ? 'text-emerald-400' : 'text-slate-500 hover:text-emerald-300'}`, children: (0, jsx_runtime_1.jsx)(lucide_react_1.CheckCircle2, { size: 14 }) }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: (e) => {
                                                                                    e.stopPropagation();
                                                                                    void handleDeleteSpot(spot.id);
                                                                                }, "aria-label": `Delete spot "${spot.title}"`, className: "p-1 rounded text-slate-500 hover:text-rose-400 cursor-pointer", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Trash2, { size: 13 }) })] })] }), (0, jsx_runtime_1.jsx)("p", { className: "text-[11px] text-slate-300 mt-1.5 leading-relaxed", children: spot.note })] }, spot.id));
                                                }) })] })] })] })] })] }));
};
exports.UniverseMapModal = UniverseMapModal;
