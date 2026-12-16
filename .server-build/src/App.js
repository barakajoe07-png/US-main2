"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = App;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const SiteHeader_1 = require("./components/editorial/SiteHeader");
const LivingGridHome_1 = require("./components/editorial/LivingGridHome");
const NowPlayingDock_1 = require("./components/editorial/NowPlayingDock");
const PrintPrimitives_1 = require("./components/editorial/PrintPrimitives");
const PageTurnTransition_1 = require("./components/editorial/PageTurnTransition");
const SignInGate_1 = require("./components/editorial/SignInGate");
const UserIdentityContext_1 = require("./context/UserIdentityContext");
const MemoryArchiveSection = (0, react_1.lazy)(() => Promise.resolve().then(() => __importStar(require('./components/editorial/MemoryArchiveSection'))).then((m) => ({ default: m.MemoryArchiveSection })));
const SoundtrackSection = (0, react_1.lazy)(() => Promise.resolve().then(() => __importStar(require('./components/editorial/SoundtrackSection'))).then((m) => ({ default: m.SoundtrackSection })));
const GazetteSection = (0, react_1.lazy)(() => Promise.resolve().then(() => __importStar(require('./components/editorial/GazetteSection'))).then((m) => ({ default: m.GazetteSection })));
const LettersSection = (0, react_1.lazy)(() => Promise.resolve().then(() => __importStar(require('./components/editorial/LettersSection'))).then((m) => ({ default: m.LettersSection })));
const AtlasSection = (0, react_1.lazy)(() => Promise.resolve().then(() => __importStar(require('./components/editorial/AtlasSection'))).then((m) => ({ default: m.AtlasSection })));
const PlaygroundSection = (0, react_1.lazy)(() => Promise.resolve().then(() => __importStar(require('./components/editorial/PlaygroundSection'))).then((m) => ({ default: m.PlaygroundSection })));
const AboutUsSection = (0, react_1.lazy)(() => Promise.resolve().then(() => __importStar(require('./components/editorial/AboutUsSection'))).then((m) => ({ default: m.AboutUsSection })));
const AdminDashboardSection = (0, react_1.lazy)(() => Promise.resolve().then(() => __importStar(require('./components/editorial/AdminDashboardSection'))).then((m) => ({ default: m.AdminDashboardSection })));
const CustomSectionView = (0, react_1.lazy)(() => Promise.resolve().then(() => __importStar(require('./components/editorial/CustomSectionView'))).then((m) => ({ default: m.CustomSectionView })));
const TheEditorModal = (0, react_1.lazy)(() => Promise.resolve().then(() => __importStar(require('./components/editorial/TheEditorModal'))).then((m) => ({ default: m.TheEditorModal })));
const CoupleCommModal = (0, react_1.lazy)(() => Promise.resolve().then(() => __importStar(require('./components/editorial/CoupleCommModal'))).then((m) => ({ default: m.CoupleCommModal })));
const coupleComm_1 = require("./utils/coupleComm");
const audioEngine_1 = require("./utils/audioEngine");
const polaroidMemories_1 = require("./utils/polaroidMemories");
const FirebaseProvider_1 = require("./components/FirebaseProvider");
const firebase_1 = require("./firebase");
function parseInitialNavigation() {
    if (typeof window === 'undefined')
        return 'index';
    const params = new URLSearchParams(window.location.search);
    const rawSec = params.get('section');
    const hash = window.location.hash.replace(/^#\/?/, '');
    const candidate = rawSec || hash;
    const validSections = [
        'index',
        'archive',
        'sound',
        'gazette',
        'letters',
        'atlas',
        'playground',
        'about',
        'admin',
    ];
    if (candidate && (validSections.includes(candidate) || candidate.startsWith('custom_'))) {
        return candidate;
    }
    // Backwards compatibility with previous URLs
    if (candidate === 'lounge')
        return 'index';
    if (candidate === 'memories')
        return 'archive';
    if (candidate === 'music')
        return 'sound';
    if (candidate === 'games' || candidate === 'pixel')
        return 'playground';
    return 'index';
}
function App() {
    const { user, isSyncActive } = (0, FirebaseProvider_1.useFirebase)();
    const { isAuthenticated, authLoading, isAdmin } = (0, UserIdentityContext_1.useUserIdentity)();
    const initialSection = (0, react_1.useMemo)(() => parseInitialNavigation(), []);
    const [activeSection, setActiveSection] = (0, react_1.useState)(initialSection);
    const [isEditorModalOpen, setIsEditorModalOpen] = (0, react_1.useState)(false);
    const [isCommModalOpen, setIsCommModalOpen] = (0, react_1.useState)(false);
    const [serverGazetteArticles, setServerGazetteArticles] = (0, react_1.useState)(undefined);
    const [serverCoupleQuotes, setServerCoupleQuotes] = (0, react_1.useState)(undefined);
    const [customSections, setCustomSections] = (0, react_1.useState)([]);
    // Auto-open modal when an incoming call arrives
    (0, react_1.useEffect)(() => {
        const unsub = coupleComm_1.coupleCommEngine.onCallState((state) => {
            if (state.status === 'incoming_ringing') {
                setIsCommModalOpen(true);
            }
        });
        return () => {
            unsub();
        };
    }, []);
    // Shared Memories State (LocalStorage + Cloud Sync)
    const [memories, setMemories] = (0, react_1.useState)(() => {
        try {
            const stored = localStorage.getItem(polaroidMemories_1.POLAROID_STORAGE_KEY);
            if (stored)
                return (0, polaroidMemories_1.normalizeStoredMemories)(JSON.parse(stored));
        }
        catch { }
        return polaroidMemories_1.DEFAULT_POLAROID_MEMORIES.map((m) => ({
            ...m,
            comments: [...(m.comments || [])],
        }));
    });
    (0, react_1.useEffect)(() => {
        try {
            localStorage.setItem(polaroidMemories_1.POLAROID_STORAGE_KEY, JSON.stringify(memories));
        }
        catch { }
    }, [memories]);
    (0, react_1.useEffect)(() => {
        if (!isSyncActive || !user)
            return;
        const unsub = (0, firebase_1.subscribeUserMemories)(user.uid, (cloudMemories) => {
            if (cloudMemories.length > 0)
                setMemories(cloudMemories);
        }, (err) => console.warn('Memories cloud sync notice:', err.message));
        return () => unsub();
    }, [isSyncActive, user]);
    // Sync shared memories, gazette dispatches & custom UI sections from persistent disk store
    const refreshUniverseFromServer = (0, react_1.useCallback)(async () => {
        try {
            const res = await fetch('/api/universe-sync');
            if (!res.ok)
                return;
            const data = await res.json();
            if (Array.isArray(data.memories) && data.memories.length > 0) {
                setMemories((0, polaroidMemories_1.normalizeStoredMemories)(data.memories));
            }
            if (Array.isArray(data.gazetteArticles)) {
                setServerGazetteArticles(data.gazetteArticles);
            }
            if (Array.isArray(data.coupleQuotes)) {
                setServerCoupleQuotes(data.coupleQuotes);
            }
            if (Array.isArray(data.customSections)) {
                setCustomSections(data.customSections);
            }
        }
        catch { }
    }, []);
    (0, react_1.useEffect)(() => {
        if (!isAuthenticated)
            return;
        refreshUniverseFromServer();
        coupleComm_1.coupleCommEngine.connect();
        const unsubUniverse = coupleComm_1.coupleCommEngine.onUniverseUpdate(() => {
            refreshUniverseFromServer();
        });
        return () => {
            unsubUniverse();
        };
    }, [isAuthenticated, refreshUniverseFromServer]);
    // Music State (Procedural Web Audio Engine)
    const [isPlayingMusic, setIsPlayingMusic] = (0, react_1.useState)(false);
    const [currentTrack, setCurrentTrack] = (0, react_1.useState)(audioEngine_1.PLAYLIST[0]);
    const handleToggleMusic = (0, react_1.useCallback)(() => {
        const playing = audioEngine_1.audioEngine.togglePlay();
        setIsPlayingMusic(playing);
    }, []);
    const handleSelectTrack = (0, react_1.useCallback)((trackId) => {
        audioEngine_1.audioEngine.playTrack(trackId);
        setIsPlayingMusic(true);
        const tr = audioEngine_1.PLAYLIST.find((t) => t.id === trackId) || audioEngine_1.PLAYLIST[0];
        setCurrentTrack(tr);
    }, []);
    // Navigation handler with URL searchParams synchronization
    const handleNavigate = (0, react_1.useCallback)((section) => {
        setActiveSection(section);
        if (typeof window !== 'undefined') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            try {
                const url = new URL(window.location.href);
                url.searchParams.set('section', section);
                window.history.pushState({ section }, '', url.toString());
            }
            catch { }
        }
    }, []);
    // Handle browser back/forward buttons
    (0, react_1.useEffect)(() => {
        const handlePopState = () => {
            setActiveSection(parseInitialNavigation());
        };
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []);
    // Auth Loading / Sign-In Gate
    if (authLoading) {
        return ((0, jsx_runtime_1.jsxs)("div", { className: "min-h-screen flex flex-col items-center justify-center bg-[#F3EFE6] text-[#141413] px-6 text-center space-y-3", children: [(0, jsx_runtime_1.jsx)("div", { className: "w-8 h-8 border-2 border-[#141413] border-t-[#A84735] rounded-full animate-spin" }), (0, jsx_runtime_1.jsx)("div", { className: "font-mono text-[10px] tracking-[0.22em] uppercase text-[#5E5A50]", children: "OPENING PRIVATE PRESS ARCHIVE\u2026" })] }));
    }
    if (!isAuthenticated) {
        return (0, jsx_runtime_1.jsx)(SignInGate_1.SignInGate, {});
    }
    const activeCustomSection = typeof activeSection === 'string' && activeSection.startsWith('custom_')
        ? customSections.find((cs) => cs.id === activeSection)
        : undefined;
    return ((0, jsx_runtime_1.jsxs)("div", { className: "min-h-screen flex flex-col bg-[#F3EFE6] text-[#171714] font-sans selection:bg-[#D9F044] selection:text-[#171714] pb-32 sm:pb-28 overflow-x-clip", children: [(0, jsx_runtime_1.jsx)(PrintPrimitives_1.GlobalPrintChrome, {}), (0, jsx_runtime_1.jsx)(PageTurnTransition_1.PageTurnTransition, { triggerKey: activeSection }), (0, jsx_runtime_1.jsx)(SiteHeader_1.SiteHeader, { activeSection: activeSection, onSelectSection: handleNavigate, isPlayingMusic: isPlayingMusic, onToggleMusic: handleToggleMusic, currentTrackTitle: currentTrack.title, onOpenEditorAI: () => setIsEditorModalOpen(true), onOpenComm: () => setIsCommModalOpen(true), customSections: customSections }), (0, jsx_runtime_1.jsxs)("main", { className: "flex-1 lg:pl-5 xl:pr-5", children: [activeSection === 'index' && ((0, jsx_runtime_1.jsx)(LivingGridHome_1.LivingGridHome, { onNavigate: handleNavigate, memories: memories, currentTrack: currentTrack, isPlayingMusic: isPlayingMusic, onToggleMusic: handleToggleMusic, onOpenMemoryLightbox: () => handleNavigate('archive'), onOpenComm: () => setIsCommModalOpen(true) })), (0, jsx_runtime_1.jsxs)(react_1.Suspense, { fallback: (0, jsx_runtime_1.jsxs)("div", { className: "min-h-[60vh] flex flex-col items-center justify-center bg-[#F3EFE6] px-6 py-20 text-center space-y-2", children: [(0, jsx_runtime_1.jsx)("div", { className: "w-8 h-8 border-2 border-[#141413] border-t-[#A84735] rounded-full animate-spin" }), (0, jsx_runtime_1.jsx)("div", { className: "font-mono text-[10px] tracking-[0.22em] uppercase text-[#77766f]", children: "TURNING PRINT PLATE\u2026" })] }), children: [activeSection === 'archive' && ((0, jsx_runtime_1.jsx)(MemoryArchiveSection, { memories: memories, onChangeMemories: setMemories, onPlayTrack: handleSelectTrack })), activeSection === 'sound' && ((0, jsx_runtime_1.jsx)(SoundtrackSection, { currentTrack: currentTrack, isPlayingMusic: isPlayingMusic, onToggleMusic: handleToggleMusic, onSelectTrack: handleSelectTrack })), activeSection === 'gazette' && ((0, jsx_runtime_1.jsx)(GazetteSection, { onOpenEditorAI: () => setIsEditorModalOpen(true), serverArticles: serverGazetteArticles, serverQuotes: serverCoupleQuotes })), activeSection === 'letters' && ((0, jsx_runtime_1.jsx)(LettersSection, { onPlayTrack: handleSelectTrack })), activeSection === 'atlas' && (0, jsx_runtime_1.jsx)(AtlasSection, {}), activeSection === 'playground' && ((0, jsx_runtime_1.jsx)(PlaygroundSection, { onPlayTrack: handleSelectTrack })), activeSection === 'about' && (0, jsx_runtime_1.jsx)(AboutUsSection, {}), activeSection === 'admin' && isAdmin && ((0, jsx_runtime_1.jsx)(AdminDashboardSection, { memories: memories, customSections: customSections, onRefreshUniverse: refreshUniverseFromServer, onNavigateSection: (sec) => handleNavigate(sec) })), activeCustomSection && ((0, jsx_runtime_1.jsx)(CustomSectionView, { section: activeCustomSection, memories: memories, onNavigateArchive: () => handleNavigate('archive') }))] })] }), (0, jsx_runtime_1.jsx)(NowPlayingDock_1.NowPlayingDock, { currentTrack: currentTrack, isPlayingMusic: isPlayingMusic, onToggleMusic: handleToggleMusic, onSelectTrack: handleSelectTrack, onOpenSoundSection: () => handleNavigate('sound') }), (0, jsx_runtime_1.jsxs)(react_1.Suspense, { fallback: null, children: [isEditorModalOpen && ((0, jsx_runtime_1.jsx)(TheEditorModal, { isOpen: isEditorModalOpen, onClose: () => setIsEditorModalOpen(false), memories: memories, onSelectMemory: () => handleNavigate('archive') })), isCommModalOpen && ((0, jsx_runtime_1.jsx)(CoupleCommModal, { isOpen: isCommModalOpen, onClose: () => setIsCommModalOpen(false), onNavigateSection: (sec) => handleNavigate(sec) }))] }), (0, jsx_runtime_1.jsx)("footer", { className: "border-t border-[#141413]/25 bg-[#E5DECF]/55 py-8 sm:py-10 px-4 sm:px-8 text-[10px] sm:text-xs font-mono text-[#77766f]", children: (0, jsx_runtime_1.jsxs)("div", { className: "max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1", children: [(0, jsx_runtime_1.jsx)("span", { className: "font-bold text-[#141413]", children: "MR. & MRS. SLAPPY" }), (0, jsx_runtime_1.jsx)("span", { children: "// SLAPPY'S INDEX\u00AE VOL. 01" }), (0, jsx_runtime_1.jsx)("span", { children: "// ISSUE 08" })] }), (0, jsx_runtime_1.jsx)("div", { className: "text-center sm:text-right text-[#33312B] tracking-[0.14em] uppercase text-[9px] sm:text-[10px]", children: "PRINTED IN NAIROBI \u00B7 FOREVER EDITION \u00B7 TWO HUMANS" })] }) })] }));
}
