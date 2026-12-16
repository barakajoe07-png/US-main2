"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LivingGridHome = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const lucide_react_1 = require("lucide-react");
const editorialMedia_1 = require("../../utils/editorialMedia");
const slappyArcade_1 = require("../../utils/slappyArcade");
const UserIdentityContext_1 = require("../../context/UserIdentityContext");
const PrintPrimitives_1 = require("./PrintPrimitives");
const WebGLHalftoneImage_1 = require("./WebGLHalftoneImage");
const CHAOS_STATS = [
    { metric: '99.8%', label: 'LOVE & DEBATES WON BY MRS.' },
    { metric: '17X', label: 'SONG REPEATS / ROAD TRIP' },
    { metric: '2:45 AM', label: 'EMERGENCY HOT POT HOUR' },
    { metric: '100%', label: 'KEYS LOST IN OWN POCKET' },
    { metric: '8 PCS', label: 'OVERSIZED HOODIES CLAIMED' },
];
const VOLUMES = [
    { id: 'sound', num: '02', title: 'The Sound', page: 'P. 14', previewImg: editorialMedia_1.NANO_BANANA_ART.soundBedPeace },
    { id: 'gazette', num: '03', title: 'The Gazette', page: 'P. 28', previewImg: editorialMedia_1.OUR_PHOTOS.flowersGive },
    { id: 'letters', num: '04', title: 'The Letters', page: 'P. 42', previewImg: editorialMedia_1.OUR_PHOTOS.flowersPortrait },
    { id: 'atlas', num: '05', title: 'The Atlas', page: 'P. 56', previewImg: editorialMedia_1.NANO_BANANA_ART.atlasCoastalVan },
    { id: 'playground', num: '06', title: 'The Playground', page: 'P. 71', previewImg: editorialMedia_1.NANO_BANANA_ART.soundChaosFunk },
    { id: 'about', num: '07', title: 'About Us', page: 'P. 86', previewImg: editorialMedia_1.OUR_PHOTOS.flowersEmbrace },
    { id: 'archive', num: '08', title: 'The Archive', page: 'P. 99', previewImg: editorialMedia_1.OUR_PHOTOS.photo03 },
];
const CONTACT_PRINTS = [
    {
        src: editorialMedia_1.OUR_PHOTOS.flowersSmile,
        frame: '01A',
        title: 'Birthday Bouquet Surprise',
        caption: 'Pink and burgundy roses wrapped in craft paper on Mrs. Slappy’s birthday.',
        date: 'NOV 19, 2026',
        exif: 'PORTRA 400 · ROLL 008 · 01A',
        circled: true,
        note: 'PRINT THIS ONE',
    },
    {
        src: editorialMedia_1.OUR_PHOTOS.flowersGive,
        frame: '02A',
        title: 'Flower Delivery Smile',
        caption: 'The proud delivery grin before the surprise bouquet reveal.',
        date: 'NOV 19, 2026',
        exif: 'PORTRA 400 · ROLL 008 · 02A',
        circled: false,
    },
    {
        src: editorialMedia_1.OUR_PHOTOS.flowersPortrait,
        frame: '03A',
        title: 'Rose & Burgundy Silk Wrap',
        caption: 'Quiet birthday afternoon light and fresh petals filling the room.',
        date: 'NOV 19, 2026',
        exif: 'PORTRA 400 · ROLL 008 · 03A',
        circled: false,
    },
    {
        src: editorialMedia_1.OUR_PHOTOS.photo03,
        frame: '04A',
        title: 'My Weakly ♡ My Slappy',
        caption: 'Original black & white portrait — Saturday, Nov 14.',
        date: 'NOV 14, 2026',
        exif: 'ILFORD HP5 · ROLL 008 · 04A',
        circled: false,
    },
    {
        src: editorialMedia_1.OUR_PHOTOS.flowersEmbrace,
        frame: '05A',
        title: 'Sanctuary Floral Embrace',
        caption: 'Warm hug beside the flower bouquet after dinner.',
        date: 'NOV 19, 2026',
        exif: 'PORTRA 400 · ROLL 008 · 05A',
        circled: false,
    },
    {
        src: editorialMedia_1.OUR_PHOTOS.mrsPortrait,
        frame: '06A',
        title: 'Golden Hour Portrait',
        caption: 'Unfiltered afternoon frame from our favorite roll.',
        date: 'NOV 19, 2026',
        exif: 'CINESTILL 800 · ROLL 008 · 06A',
        circled: false,
    },
];
const LivingGridHome = ({ onNavigate, memories, currentTrack, isPlayingMusic, onToggleMusic, onOpenComm, }) => {
    const { identity } = (0, UserIdentityContext_1.useUserIdentity)();
    const videoRef = (0, react_1.useRef)(null);
    const [isVideoPlaying, setIsVideoPlaying] = (0, react_1.useState)(true);
    const [isVideoMuted, setIsVideoMuted] = (0, react_1.useState)(true);
    const [videoTimestamp, setVideoTimestamp] = (0, react_1.useState)('00:00');
    const [chaosIndex, setChaosIndex] = (0, react_1.useState)(0);
    const [activeRandomItem, setActiveRandomItem] = (0, react_1.useState)(slappyArcade_1.RANDOMIZER_ITEMS[0]);
    const [isRollingDice, setIsRollingDice] = (0, react_1.useState)(false);
    const [prefersReducedMotion, setPrefersReducedMotion] = (0, react_1.useState)(false);
    (0, react_1.useEffect)(() => {
        const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
        if (mq) {
            setPrefersReducedMotion(mq.matches);
            const onChange = (e) => setPrefersReducedMotion(e.matches);
            mq.addEventListener('change', onChange);
            return () => mq.removeEventListener('change', onChange);
        }
    }, []);
    // Direct-DOM GPU parallax refs (avoids per-frame React re-renders on scroll & pointermove)
    const coverPhotoRef = (0, react_1.useRef)(null);
    const pointerParallaxRef = (0, react_1.useRef)({ x: 0, y: 0 });
    const scrollShiftRef = (0, react_1.useRef)(0);
    const applyCoverTransform = () => {
        if (!coverPhotoRef.current || prefersReducedMotion)
            return;
        const { x, y } = pointerParallaxRef.current;
        const sy = scrollShiftRef.current;
        coverPhotoRef.current.style.transform = `translate3d(${(x * -6).toFixed(2)}px, ${(y * -5 - sy * 0.18).toFixed(2)}px, 0)`;
    };
    (0, react_1.useEffect)(() => {
        if (prefersReducedMotion)
            return;
        const onScroll = () => {
            scrollShiftRef.current = Math.min(36, window.scrollY * 0.08);
            applyCoverTransform();
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, [prefersReducedMotion]);
    // Lightweight Scroll-Triggered Editorial Reveals (respects reduced motion)
    (0, react_1.useEffect)(() => {
        const els = Array.from(document.querySelectorAll('.editorial-reveal'));
        if (!els.length)
            return;
        if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
            els.forEach((el) => el.classList.add('is-visible'));
            return;
        }
        const io = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
        els.forEach((el) => io.observe(el));
        return () => io.disconnect();
    }, [prefersReducedMotion]);
    // Optical Loupe (Desktop Hover & Mobile Long-Press Hold)
    const [loupe, setLoupe] = (0, react_1.useState)({
        active: false,
        x: 0,
        y: 0,
        relX: 50,
        relY: 50,
        src: '',
        exif: '',
    });
    const longPressTimerRef = (0, react_1.useRef)(null);
    const isTouchLoupeActiveRef = (0, react_1.useRef)(false);
    // Full-Screen Darkroom Photo Viewer Modal State
    const [viewerIndex, setViewerIndex] = (0, react_1.useState)(null);
    const viewerSwipeStartXRef = (0, react_1.useRef)(0);
    (0, react_1.useEffect)(() => {
        if (viewerIndex === null)
            return;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const onKey = (e) => {
            if (e.key === 'Escape')
                setViewerIndex(null);
            if (e.key === 'ArrowRight')
                setViewerIndex((i) => (i === null ? null : (i + 1) % CONTACT_PRINTS.length));
            if (e.key === 'ArrowLeft')
                setViewerIndex((i) => (i === null ? null : (i - 1 + CONTACT_PRINTS.length) % CONTACT_PRINTS.length));
        };
        window.addEventListener('keydown', onKey);
        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener('keydown', onKey);
        };
    }, [viewerIndex]);
    // Desktop Magnetic Chapter Preview
    const [hoveredVolume, setHoveredVolume] = (0, react_1.useState)(null);
    const [tocCursor, setTocCursor] = (0, react_1.useState)({ x: 0, y: 0, tilt: 0 });
    const prevCursorXRef = (0, react_1.useRef)(0);
    // AI Relationship Pulse
    const [relationshipPulse, setRelationshipPulse] = (0, react_1.useState)(null);
    const [isPulseLoading, setIsPulseLoading] = (0, react_1.useState)(false);
    const fetchRelationshipPulse = async () => {
        setIsPulseLoading(true);
        try {
            const hr = new Date().getHours();
            const timeOfDay = hr < 12 ? 'morning' : hr < 18 ? 'afternoon' : 'evening';
            const r = await fetch('/api/ai/relationship-pulse', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    recentMemoryTitles: memories.slice(0, 5).map((m) => m.title),
                    currentTrack: currentTrack.title,
                    timeOfDay,
                    userRole: identity,
                }),
            });
            const data = await r.json();
            if (data?.headline)
                setRelationshipPulse(data);
        }
        catch {
            // ignore offline
        }
        setIsPulseLoading(false);
    };
    (0, react_1.useEffect)(() => {
        void fetchRelationshipPulse();
    }, [identity]);
    (0, react_1.useEffect)(() => {
        const vid = videoRef.current;
        if (!vid)
            return;
        const updateTime = () => {
            const cur = Math.floor(vid.currentTime);
            const mins = String(Math.floor(cur / 60)).padStart(2, '0');
            const secs = String(cur % 60).padStart(2, '0');
            setVideoTimestamp(`${mins}:${secs}`);
        };
        vid.addEventListener('timeupdate', updateTime);
        return () => vid.removeEventListener('timeupdate', updateTime);
    }, []);
    const handleCoverMouseMove = (e) => {
        if (prefersReducedMotion)
            return;
        const rect = e.currentTarget.getBoundingClientRect();
        pointerParallaxRef.current = {
            x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
            y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
        };
        applyCoverTransform();
    };
    const handleCoverMouseLeave = () => {
        pointerParallaxRef.current = { x: 0, y: 0 };
        applyCoverTransform();
    };
    const handleToggleVideoPlay = () => {
        const vid = videoRef.current;
        if (!vid)
            return;
        if (vid.paused) {
            vid.play().then(() => setIsVideoPlaying(true)).catch(() => { });
        }
        else {
            vid.pause();
            setIsVideoPlaying(false);
        }
    };
    const handleToggleVideoMute = () => {
        const vid = videoRef.current;
        if (!vid)
            return;
        vid.muted = !vid.muted;
        setIsVideoMuted(vid.muted);
    };
    const handleRollDice = (e) => {
        e.stopPropagation();
        setIsRollingDice(true);
        setTimeout(() => {
            const nextIdx = Math.floor(Math.random() * slappyArcade_1.RANDOMIZER_ITEMS.length);
            setActiveRandomItem(slappyArcade_1.RANDOMIZER_ITEMS[nextIdx]);
            setIsRollingDice(false);
        }, 350);
    };
    const startTouchLoupe = (e, src, exif) => {
        const touch = e.touches[0];
        const rect = e.currentTarget.getBoundingClientRect();
        const x = touch.clientX;
        const y = touch.clientY;
        const relX = ((x - rect.left) / rect.width) * 100;
        const relY = ((y - rect.top) / rect.height) * 100;
        if (longPressTimerRef.current)
            clearTimeout(longPressTimerRef.current);
        isTouchLoupeActiveRef.current = false;
        longPressTimerRef.current = window.setTimeout(() => {
            isTouchLoupeActiveRef.current = true;
            setLoupe({ active: true, x, y, relX, relY, src, exif });
        }, 260);
    };
    const moveTouchLoupe = (e) => {
        if (!isTouchLoupeActiveRef.current) {
            if (longPressTimerRef.current) {
                clearTimeout(longPressTimerRef.current);
                longPressTimerRef.current = null;
            }
            return;
        }
        const touch = e.touches[0];
        const rect = e.currentTarget.getBoundingClientRect();
        setLoupe((prev) => ({
            ...prev,
            x: touch.clientX,
            y: touch.clientY,
            relX: Math.max(0, Math.min(100, ((touch.clientX - rect.left) / rect.width) * 100)),
            relY: Math.max(0, Math.min(100, ((touch.clientY - rect.top) / rect.height) * 100)),
        }));
    };
    const endTouchLoupe = (idx) => {
        if (longPressTimerRef.current) {
            clearTimeout(longPressTimerRef.current);
            longPressTimerRef.current = null;
        }
        if (isTouchLoupeActiveRef.current) {
            isTouchLoupeActiveRef.current = false;
            setLoupe((prev) => ({ ...prev, active: false }));
        }
        else {
            setViewerIndex(idx);
        }
    };
    return ((0, jsx_runtime_1.jsxs)("div", { className: "relative min-h-screen w-full max-w-full overflow-x-hidden bg-[#F3EFE6] text-[#141413]", children: [(0, jsx_runtime_1.jsx)("section", { className: "relative z-10 max-w-7xl mx-auto px-3 sm:px-6 lg:px-10 pt-3 sm:pt-6 pb-8", children: (0, jsx_runtime_1.jsxs)("div", { onMouseMove: handleCoverMouseMove, onMouseLeave: handleCoverMouseLeave, className: "grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-stretch", children: [(0, jsx_runtime_1.jsxs)("div", { className: "lg:col-span-7 min-w-0 relative border border-[#141413] bg-[#141413] overflow-hidden shadow-[0_24px_55px_-20px_rgba(20,20,19,0.4)] flex flex-col justify-between min-h-[560px] sm:min-h-[670px]", children: [(0, jsx_runtime_1.jsxs)("div", { ref: coverPhotoRef, className: "absolute inset-0 z-0 overflow-hidden transition-transform duration-200 ease-out will-change-transform", children: [(0, jsx_runtime_1.jsx)("img", { src: editorialMedia_1.OUR_PHOTOS.photo03, alt: "Mr. & Mrs. Slappy magazine cover portrait", className: "w-full h-full object-cover object-[50%_72%] scale-[1.52] brightness-[0.88] contrast-[1.08]" }), (0, jsx_runtime_1.jsx)("div", { className: "absolute inset-0 bg-gradient-to-b from-[#141413]/75 via-[#141413]/15 to-[#141413]/95" })] }), (0, jsx_runtime_1.jsx)("div", { "aria-hidden": "true", className: "hidden sm:block absolute right-2.5 top-28 bottom-28 z-[6] pointer-events-none select-none font-mono text-[8px] tracking-[0.28em] uppercase text-[#F3EFE6]/45 [writing-mode:vertical-rl]", children: "ISSN 2026-SLAPPY // NAIROBI ARCHIVE // EDITION 08" }), (0, jsx_runtime_1.jsxs)("div", { className: "relative z-10 select-none", children: [(0, jsx_runtime_1.jsx)("div", { className: "bg-[#EFE9DA] torn-paper-bottom px-3 sm:px-6 pt-2.5 pb-5 border-b border-[#141413]/25", children: (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between gap-2 text-[9px] font-mono tracking-[0.16em] uppercase text-[#141413]", children: [(0, jsx_runtime_1.jsx)("span", { className: "font-bold", children: "VOL. 01 // ISSUE 08" }), (0, jsx_runtime_1.jsx)("span", { className: "text-[8px] text-[#827C70] hidden sm:inline", children: "NAIROBI \u00B7 PRIVATE PRESS" }), (0, jsx_runtime_1.jsx)("span", { className: "px-2 py-0.5 rounded-full bg-[#141413] text-[#D9F044] font-bold text-[8px] shrink-0", children: "COLLECTOR EDITION" })] }) }), (0, jsx_runtime_1.jsxs)("div", { className: "px-2.5 sm:px-5 pt-2 sm:pt-3 relative", children: [(0, jsx_runtime_1.jsxs)("div", { "aria-hidden": "true", className: "font-display font-black uppercase tracking-[-0.045em] leading-[0.82] text-center editorial-stroke-ghost translate-x-[2px] translate-y-[4px] pointer-events-none select-none", style: { fontSize: 'clamp(2.6rem, 12.2vw, 6.2rem)' }, children: ["MR. & MRS.", (0, jsx_runtime_1.jsx)("br", {}), "SLAPPY"] }), (0, jsx_runtime_1.jsxs)("h1", { className: "absolute inset-x-2.5 sm:inset-x-5 top-2 sm:top-3 font-display font-black uppercase text-[#F5F1E8] tracking-[-0.045em] leading-[0.82] text-center drop-shadow-[0_6px_18px_rgba(0,0,0,0.75)]", style: { fontSize: 'clamp(2.6rem, 12.2vw, 6.2rem)' }, children: ["MR. ", (0, jsx_runtime_1.jsx)("span", { className: "italic text-[#D94C36] font-normal", children: "&" }), " MRS.", (0, jsx_runtime_1.jsx)("br", {}), "SLAPPY"] }), (0, jsx_runtime_1.jsxs)("div", { className: "mt-2 sm:mt-3 flex items-center justify-between px-1 text-[8px] sm:text-[9px] font-mono uppercase tracking-[0.22em] text-[#F3EFE6]/75", children: [(0, jsx_runtime_1.jsx)("span", { children: "EST. 2024" }), (0, jsx_runtime_1.jsx)("span", { className: "h-[1px] flex-1 mx-3 bg-[#F3EFE6]/25" }), (0, jsx_runtime_1.jsx)("span", { className: "text-[#D9F044] font-bold", children: "AN INTERNET OF TWO PEOPLE" })] })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "relative z-20 flex-1 flex flex-col justify-end px-3 sm:px-6 pb-4 pt-20 sm:pt-24 space-y-4", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-end justify-between gap-2", children: [(0, jsx_runtime_1.jsxs)("div", { className: "space-y-3 max-w-[195px] sm:max-w-[250px]", children: [(0, jsx_runtime_1.jsxs)("div", { className: "border-l-2 border-[#D94C36] pl-2.5 bg-[#141413]/45 py-1 pr-2 backdrop-blur-[1px]", children: [(0, jsx_runtime_1.jsx)("div", { className: "text-[8px] sm:text-[9px] font-mono font-bold tracking-[0.18em] text-[#D94C36] uppercase", children: "INSIDE:" }), (0, jsx_runtime_1.jsx)("div", { className: "font-display text-sm sm:text-lg font-bold text-[#F3EFE6] leading-[1.08]", children: "THE 17TH SONG RULE" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "border-l-2 border-[#D9F044] pl-2.5 bg-[#141413]/45 py-1 pr-2 backdrop-blur-[1px]", children: [(0, jsx_runtime_1.jsx)("div", { className: "text-[8px] sm:text-[9px] font-mono font-bold tracking-[0.18em] text-[#D9F044] uppercase", children: "SPECIAL REPORT:" }), (0, jsx_runtime_1.jsx)("div", { className: "font-display text-sm sm:text-lg font-bold text-[#F3EFE6] leading-[1.08]", children: "2:45 AM TRUFFLE HOT POT" })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "font-handwriting text-2xl sm:text-3xl text-[#D94C36] -rotate-6 text-right select-none drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]", children: ["Better", (0, jsx_runtime_1.jsx)("br", {}), "Together ", (0, jsx_runtime_1.jsx)("span", { className: "text-[#F3EFE6]", children: "\u2665" })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "pt-3 border-t border-white/20 flex items-end justify-between gap-2", children: [(0, jsx_runtime_1.jsx)(PrintPrimitives_1.UpcBarcode, { label: "ISSUE 01 // PRICELESS", className: "scale-[0.82] sm:scale-95 origin-bottom-left shrink-0" }), (0, jsx_runtime_1.jsxs)("div", { className: "text-right space-y-1 text-[#F3EFE6] min-w-0", children: [(0, jsx_runtime_1.jsx)("div", { className: "text-[8px] sm:text-[9px] font-mono uppercase tracking-[0.14em] text-white/80 whitespace-nowrap", children: "VOL. 01 // ISSUE 08" }), (0, jsx_runtime_1.jsx)("div", { className: "text-[8px] sm:text-[9px] font-mono uppercase tracking-[0.08em] font-bold text-[#D9F044]", children: "PRICE: ONE HUG & CRISPY FRIES" }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => document.getElementById('editors-note-section')?.scrollIntoView({ behavior: 'smooth' }), className: "inline-flex items-center gap-1 text-[8px] font-mono uppercase tracking-[0.18em] text-white/80 hover:text-[#D9F044] cursor-pointer pt-0.5 active:translate-y-0.5 transition-transform", children: [(0, jsx_runtime_1.jsx)("span", { children: "SCROLL TO EXPLORE" }), (0, jsx_runtime_1.jsx)(lucide_react_1.ChevronDown, { size: 10 })] })] })] })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "lg:col-span-5 min-w-0 flex flex-col justify-between gap-5 border-t lg:border-t-0 lg:border-l border-[#141413] pt-5 lg:pt-0 lg:pl-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "border border-[#141413] bg-[#141413] text-[#F3EFE6] shadow-md", children: [(0, jsx_runtime_1.jsxs)("div", { className: "px-3.5 py-2 border-b border-white/15 flex items-center justify-between text-[9px] font-mono tracking-[0.16em] uppercase", children: [(0, jsx_runtime_1.jsxs)("span", { className: "flex items-center gap-2 font-bold", children: [(0, jsx_runtime_1.jsx)("span", { className: "w-2 h-2 rounded-full bg-[#D9F044]" }), "MOTION PLATE // ", videoTimestamp] }), (0, jsx_runtime_1.jsx)("span", { className: "text-white/65", children: "REEL 02 \u00B7 NBO" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "relative aspect-[16/10] w-full overflow-hidden bg-black", children: [(0, jsx_runtime_1.jsx)("video", { ref: videoRef, src: editorialMedia_1.OUR_VIDEOS.video02, poster: editorialMedia_1.OUR_PHOTOS.mrsPortrait, autoPlay: true, muted: isVideoMuted, loop: true, playsInline: true, className: "w-full h-full object-cover object-[50%_28%]" }), (0, jsx_runtime_1.jsx)("div", { className: "absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/70 to-transparent pointer-events-none" }), (0, jsx_runtime_1.jsxs)("div", { className: "absolute bottom-2.5 left-3 right-3 z-20 flex items-center justify-between", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-1.5", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: handleToggleVideoPlay, className: "min-w-[34px] min-h-[34px] p-2 bg-[#141413]/90 hover:bg-[#D9F044] hover:text-[#141413] active:scale-95 text-white border border-white/30 cursor-pointer flex items-center justify-center transition-colors", "aria-label": isVideoPlaying ? 'Pause video' : 'Play video', children: isVideoPlaying ? (0, jsx_runtime_1.jsx)(lucide_react_1.Pause, { size: 12 }) : (0, jsx_runtime_1.jsx)(lucide_react_1.Play, { size: 12 }) }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: handleToggleVideoMute, className: "min-w-[34px] min-h-[34px] p-2 bg-[#141413]/90 hover:bg-[#D9F044] hover:text-[#141413] active:scale-95 text-white border border-white/30 cursor-pointer flex items-center justify-center transition-colors", "aria-label": isVideoMuted ? 'Unmute video' : 'Mute video', children: isVideoMuted ? (0, jsx_runtime_1.jsx)(lucide_react_1.VolumeX, { size: 12 }) : (0, jsx_runtime_1.jsx)(lucide_react_1.Volume2, { size: 12 }) })] }), (0, jsx_runtime_1.jsx)("span", { className: "text-[9px] font-mono uppercase tracking-[0.16em] bg-[#141413]/90 px-2.5 py-1 border border-white/25 text-[#D9F044]", children: "9:57 PM \u00B7 ARCHIVE" })] })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "border border-[#141413] bg-white divide-y divide-[#141413]", children: [onOpenComm && ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: onOpenComm, className: "w-full text-left p-4 hover:bg-[#F3EFE6] active:bg-[#EAE4D7] pressable flex items-center justify-between gap-3 cursor-pointer group", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsxs)("div", { className: "text-[9px] font-mono tracking-[0.16em] uppercase text-[#2E6648] font-bold flex items-center gap-1.5", children: [(0, jsx_runtime_1.jsx)("span", { className: "w-1.5 h-1.5 rounded-full bg-[#2E6648]" }), "01 / THE SANCTUARY LINE"] }), (0, jsx_runtime_1.jsx)("div", { className: "font-display text-lg font-bold text-[#141413] group-hover:text-[#A84735] mt-0.5", children: "Direct Chat, Voice & Video" })] }), (0, jsx_runtime_1.jsx)("div", { className: "w-10 h-10 border border-[#141413] bg-[#141413] text-[#D9F044] group-hover:bg-[#A84735] group-hover:text-white flex items-center justify-center shrink-0 transition-colors", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Phone, { size: 15 }) })] })), (0, jsx_runtime_1.jsxs)("div", { onClick: () => onNavigate('sound'), className: "p-4 hover:bg-[#F3EFE6] active:bg-[#EAE4D7] transition-colors flex items-center justify-between gap-3 cursor-pointer group", children: [(0, jsx_runtime_1.jsxs)("div", { className: "min-w-0", children: [(0, jsx_runtime_1.jsx)("div", { className: "text-[9px] font-mono tracking-[0.16em] uppercase text-[#827C70] font-bold", children: "02 / ON THE DECK" }), (0, jsx_runtime_1.jsx)("div", { className: "font-display text-base font-bold truncate group-hover:text-[#A84735] mt-0.5", children: currentTrack.title }), (0, jsx_runtime_1.jsxs)("div", { className: "text-[10px] font-mono text-[#827C70]", children: [currentTrack.genre, " \u00B7 ", currentTrack.tempoBpm, " BPM"] })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: (e) => {
                                                        e.stopPropagation();
                                                        onToggleMusic();
                                                    }, className: "min-h-[38px] px-3 py-2 border border-[#141413] bg-[#141413] text-[#D9F044] hover:bg-[#D9F044] hover:text-[#141413] font-mono text-[10px] font-bold flex items-center gap-1.5 cursor-pointer shrink-0 pressable", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Disc3, { size: 12, className: isPlayingMusic ? 'animate-spin' : '' }), (0, jsx_runtime_1.jsx)("span", { children: isPlayingMusic ? 'PAUSE' : 'SPIN' })] })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => onNavigate('letters'), className: "w-full text-left p-4 hover:bg-[#F3EFE6] active:bg-[#EAE4D7] pressable flex items-center justify-between gap-3 cursor-pointer group", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("div", { className: "text-[9px] font-mono tracking-[0.16em] uppercase text-[#A84735] font-bold", children: "04 / SEALED DISPATCH" }), (0, jsx_runtime_1.jsx)("div", { className: "font-display text-base font-bold text-[#141413] group-hover:text-[#A84735] mt-0.5", children: "\u201CFor your eyes only.\u201D" })] }), (0, jsx_runtime_1.jsx)("div", { className: "w-10 h-10 border border-[#A84735] bg-[#A84735] text-white flex items-center justify-center shrink-0", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Lock, { size: 15 }) })] })] })] })] }) }), (0, jsx_runtime_1.jsx)("section", { id: "editors-note-section", className: "editorial-reveal max-w-7xl mx-auto px-3 sm:px-6 lg:px-10 py-10 sm:py-16", children: (0, jsx_runtime_1.jsxs)("div", { className: "relative flex flex-col lg:flex-row items-center lg:items-start justify-center border-y border-[#141413] py-10 sm:py-12", children: [(0, jsx_runtime_1.jsxs)("div", { className: "w-full lg:w-7/12 relative bg-[#EFEAE0] torn-paper-sheet border border-[#141413]/25 p-6 sm:p-10 shadow-[0_20px_50px_-20px_rgba(20,20,19,0.3)] space-y-6", style: {
                                backgroundImage: 'repeating-linear-gradient(180deg, transparent 0px, transparent 31px, rgba(20,20,19,0.035) 31px, rgba(20,20,19,0.035) 32px)',
                            }, children: [(0, jsx_runtime_1.jsx)(PrintPrimitives_1.ScotchTape, { className: "mx-auto -mt-8 mb-2 -rotate-1" }), (0, jsx_runtime_1.jsx)("div", { "aria-hidden": "true", className: "pointer-events-none select-none absolute top-4 right-5 font-display text-6xl sm:text-8xl font-black editorial-stroke-dark", children: "01" }), (0, jsx_runtime_1.jsxs)("div", { className: "relative z-10 border-b border-[#141413]/25 pb-4 space-y-1.5", children: [(0, jsx_runtime_1.jsx)("div", { className: "text-[9px] font-mono uppercase tracking-[0.2em] text-[#A84735] font-bold", children: "EDITORIAL NOTE // ISSUE 08" }), (0, jsx_runtime_1.jsxs)("h2", { className: "font-display text-3xl sm:text-4xl font-black tracking-tight uppercase text-[#141413] leading-[0.94] ink-bleed", children: ["A LETTER FROM", (0, jsx_runtime_1.jsx)("br", {}), "THE EDITORS"] })] }), (0, jsx_runtime_1.jsx)("p", { className: "font-serif text-base sm:text-[18px] leading-[1.72] text-[#33312B] max-w-[54ch] text-justify hyphens-auto first-letter:font-display first-letter:text-6xl first-letter:font-black first-letter:float-left first-letter:mr-3.5 first-letter:mt-1 first-letter:leading-[0.8] first-letter:text-[#A84735] ink-bleed", children: "Welcome to our little corner of the internet \u2014 a collection of chaos, birthday flowers, music, and everything in between. This is more than a website; it is a time capsule of us. Here is to more midnight burgers, more debates with zero evidence, and forever." }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-5 pt-2", children: [(0, jsx_runtime_1.jsx)("div", { className: "font-serif italic text-sm text-[#33312B]", children: "With love," }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-end gap-x-8 gap-y-4", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsxs)("div", { className: "font-handwriting text-4xl font-bold text-[#141413] -rotate-2 leading-none", children: ["Mr. Slappy ", (0, jsx_runtime_1.jsx)("span", { className: "text-2xl", children: "\u2665" })] }), (0, jsx_runtime_1.jsx)("div", { className: "h-[1px] w-28 bg-[#141413]/45 -rotate-1 mt-1" })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsxs)("div", { className: "font-handwriting text-4xl font-bold text-[#A84735] -rotate-1 leading-none", children: ["Mrs. Slappy ", (0, jsx_runtime_1.jsx)("span", { className: "text-2xl", children: "\u2665" })] }), (0, jsx_runtime_1.jsx)("div", { className: "h-[1px] w-32 bg-[#A84735]/45 rotate-1 mt-1" })] })] }), (0, jsx_runtime_1.jsx)("div", { className: "pt-2 pb-1", children: (0, jsx_runtime_1.jsx)(PrintPrimitives_1.RubberStamp, { text: "APPROVED BY \u2665", subtext: "EDITORIAL BOARD", color: "#B52D28", className: "-rotate-3" }) })] })] }), (0, jsx_runtime_1.jsx)("div", { className: "w-full max-w-[310px] lg:w-5/12 mt-5 sm:mt-6 lg:mt-16 lg:-ml-8 ml-auto mr-2 sm:mr-8 lg:mr-0 relative z-20", children: (0, jsx_runtime_1.jsxs)("div", { onClick: () => setChaosIndex((p) => (p + 1) % CHAOS_STATS.length), className: "relative w-full thermal-receipt border border-[#141413]/30 px-5 pt-8 pb-9 shadow-[0_18px_40px_-14px_rgba(20,20,19,0.4)] font-mono text-[#141413] cursor-pointer transition-transform hover:rotate-0 active:scale-[0.99]", style: { transform: 'rotate(1.8deg)' }, children: [(0, jsx_runtime_1.jsx)(PrintPrimitives_1.ScotchTape, { className: "absolute -top-2.5 left-1/2 -translate-x-1/2 -rotate-2 h-5 w-16" }), (0, jsx_runtime_1.jsxs)("div", { className: "text-center border-b border-dashed border-[#141413]/45 pb-3 space-y-1", children: [(0, jsx_runtime_1.jsx)("div", { className: "inline-block bg-[#141413] text-[#FBF8F1] px-2.5 py-0.5 text-[11px] font-bold tracking-[0.2em]", children: "SLAPPY DAILY REPORT" }), (0, jsx_runtime_1.jsxs)("div", { className: "text-[9px] text-[#827C70] tracking-widest", children: ["REG #02 \u00B7 ", identity.toUpperCase()] })] }), (0, jsx_runtime_1.jsx)("div", { className: "py-4 space-y-2.5 text-[10px] border-b border-dashed border-[#141413]/45", children: CHAOS_STATS.map((st, idx) => ((0, jsx_runtime_1.jsxs)("div", { className: `flex items-baseline justify-between gap-2 py-0.5 transition-colors ${idx === chaosIndex ? 'font-bold bg-[#D9F044]/55 px-1.5 -mx-1.5 border-l-2 border-[#141413]' : ''}`, children: [(0, jsx_runtime_1.jsx)("span", { className: "truncate", children: st.label }), (0, jsx_runtime_1.jsx)("span", { className: "shrink-0 tabular-nums font-bold", children: st.metric })] }, st.label))) }), (0, jsx_runtime_1.jsxs)("div", { className: "py-3 border-b border-dashed border-[#141413]/45 space-y-1.5", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between text-[9px]", children: [(0, jsx_runtime_1.jsx)("span", { className: "font-bold tracking-wider", children: "DARE:" }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: handleRollDice, className: "underline hover:text-[#A84735] flex items-center gap-1 cursor-pointer font-bold", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Dice5, { size: 10, className: isRollingDice ? 'animate-spin' : '' }), "ROLL"] })] }), (0, jsx_runtime_1.jsx)("div", { className: "text-[10px] font-sans font-semibold text-[#141413]", children: activeRandomItem.title })] }), (0, jsx_runtime_1.jsxs)("div", { className: "pt-3 space-y-1.5", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between text-[9px]", children: [(0, jsx_runtime_1.jsxs)("span", { className: "font-bold flex items-center gap-1 tracking-wider", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Sparkles, { size: 10, className: "text-[#A84735]" }), "AI PULSE"] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: (e) => {
                                                            e.stopPropagation();
                                                            void fetchRelationshipPulse();
                                                        }, disabled: isPulseLoading, className: "underline text-[#A84735] cursor-pointer font-bold", children: isPulseLoading ? '...' : 'REFRESH' })] }), relationshipPulse && ((0, jsx_runtime_1.jsxs)("div", { className: "text-[10px] leading-snug text-[#33312B]", children: [(0, jsx_runtime_1.jsx)("div", { className: "font-bold text-[#141413]", children: relationshipPulse.headline }), (0, jsx_runtime_1.jsx)("div", { className: "italic mt-0.5", children: relationshipPulse.subline })] }))] }), (0, jsx_runtime_1.jsx)("div", { className: "pt-4 text-center text-[8px] tracking-[0.22em] text-[#827C70]", children: "*** VOL. 01 // ISSUE 08 ***" })] }) })] }) }), (0, jsx_runtime_1.jsx)("section", { className: "editorial-reveal bg-[#111110] text-[#F3EFE6] border-y-2 border-[#141413] py-12 sm:py-16 relative overflow-hidden", children: (0, jsx_runtime_1.jsxs)("div", { className: "max-w-7xl mx-auto px-3 sm:px-6 lg:px-10 space-y-10 relative", children: [(0, jsx_runtime_1.jsx)("div", { "aria-hidden": "true", className: "hidden sm:block pointer-events-none select-none absolute -top-4 right-4 font-display text-7xl lg:text-8xl font-black editorial-stroke-ghost opacity-25", children: "ROLL 008" }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-col sm:flex-row sm:items-end justify-between gap-5 border-b border-white/15 pb-6 relative z-10", children: [(0, jsx_runtime_1.jsxs)("div", { className: "relative space-y-2", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2.5", children: [(0, jsx_runtime_1.jsx)("svg", { width: "32", height: "20", viewBox: "0 0 36 24", className: "text-[#D94C36] rotate-6 shrink-0", children: (0, jsx_runtime_1.jsx)("path", { d: "M4,20 L2,6 L11,14 L18,3 L25,14 L34,6 L32,20 Z", fill: "none", stroke: "currentColor", strokeWidth: "2.4", strokeLinejoin: "round" }) }), (0, jsx_runtime_1.jsx)("span", { className: "text-[9px] font-mono uppercase tracking-[0.22em] text-amber-400/90 font-bold", children: "NEGATIVE ARCHIVE \u00B7 PORTRA 400 \u00B7 ILFORD HP5" })] }), (0, jsx_runtime_1.jsxs)("h2", { className: "font-display text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight uppercase leading-[0.92]", children: ["Moments Moving", (0, jsx_runtime_1.jsx)("br", {}), "Quietly Through", (0, jsx_runtime_1.jsx)("br", {}), (0, jsx_runtime_1.jsx)("span", { className: "italic font-normal text-[#EAE4D7]", children: "the Dark" })] }), (0, jsx_runtime_1.jsx)("p", { className: "text-xs sm:text-sm font-serif italic text-[#C9C1B0] max-w-md pt-1", children: "Selected silver-gelatin contact prints and birthday frames from the Slappy family roll." })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => onNavigate('archive'), className: "self-start sm:self-end min-h-[42px] px-4 py-2 border border-white/45 rounded-full text-xs font-mono font-bold text-[#F3EFE6] hover:bg-[#D9F044] hover:text-[#141413] hover:border-[#D9F044] flex items-center gap-2 cursor-pointer pressable", children: [(0, jsx_runtime_1.jsx)("span", { children: "VIEW ARCHIVE" }), (0, jsx_runtime_1.jsx)("span", { children: "\u2192" })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "border border-white/20 bg-[#1B1A17] p-3 sm:p-4 space-y-2.5 max-w-full overflow-hidden", children: [(0, jsx_runtime_1.jsx)("div", { "aria-hidden": "true", className: "h-4 w-full border-y border-white/15 bg-[#262420]", style: {
                                        backgroundImage: 'repeating-linear-gradient(90deg, transparent 0px, transparent 8px, #0D0C0B 8px, #0D0C0B 20px, transparent 20px, transparent 28px)',
                                        backgroundSize: '28px 10px',
                                        backgroundPosition: 'center',
                                        backgroundRepeat: 'repeat-x',
                                    } }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between text-[9px] font-mono tracking-[0.2em] text-amber-400 uppercase px-1 font-bold", children: [(0, jsx_runtime_1.jsx)("span", { children: "KODAK PORTRA 400 \u00B7 ROLL 008" }), (0, jsx_runtime_1.jsx)("span", { children: "\u25C4 SAFETY FILM \u00B7 NBO \u25BA" })] }), (0, jsx_runtime_1.jsx)("div", { className: "flex gap-3.5 overflow-x-auto snap-x snap-mandatory py-2 no-scrollbar touch-pan-x max-w-full", children: CONTACT_PRINTS.map((ph, idx) => ((0, jsx_runtime_1.jsxs)("div", { onClick: () => setViewerIndex(idx), className: "relative snap-start shrink-0 w-[225px] sm:w-64 bg-[#0B0B0A] border-x border-y border-white/25 p-2.5 cursor-pointer group hover:border-[#D9F044] pressable", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between text-[9px] font-mono text-amber-400/95 mb-1.5 font-bold", children: [(0, jsx_runtime_1.jsxs)("span", { children: ["\u25C4 FRAME ", ph.frame] }), (0, jsx_runtime_1.jsx)("span", { className: "text-white/60 font-normal", children: ph.date })] }), (0, jsx_runtime_1.jsxs)("div", { className: "aspect-[4/3] overflow-hidden bg-neutral-900 relative border border-white/15", children: [(0, jsx_runtime_1.jsx)("img", { src: ph.src, alt: ph.title, loading: "lazy", className: `w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${ph.frame === '04A' ? 'object-[50%_72%] scale-[1.35]' : 'object-[50%_30%]'}` }), ph.circled && ((0, jsx_runtime_1.jsx)(PrintPrimitives_1.GreasePencilCircle, { label: ph.note, className: "absolute inset-2 z-20 flex flex-col items-end justify-start" }))] }), (0, jsx_runtime_1.jsx)("div", { className: "pt-2 font-display text-sm font-bold text-[#F3EFE6] truncate", children: ph.title })] }, `strip_${ph.frame}`))) }), (0, jsx_runtime_1.jsx)("div", { "aria-hidden": "true", className: "h-4 w-full border-y border-white/15 bg-[#262420]", style: {
                                        backgroundImage: 'repeating-linear-gradient(90deg, transparent 0px, transparent 8px, #0D0C0B 8px, #0D0C0B 20px, transparent 20px, transparent 28px)',
                                        backgroundSize: '28px 10px',
                                        backgroundPosition: 'center',
                                        backgroundRepeat: 'repeat-x',
                                    } })] }), (0, jsx_runtime_1.jsxs)("div", { className: "bg-[#ECE6D8] text-[#141413] border border-[#141413] p-3.5 sm:p-6 shadow-2xl space-y-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-2 lg:grid-cols-12 gap-3.5 sm:gap-5 items-start", style: { cursor: loupe.active ? 'none' : 'crosshair' }, children: [CONTACT_PRINTS.map((ph, idx) => {
                                            // Balanced Asymmetric Editorial Rhythm: zero orphan mobile cells, zero stretched frames
                                            const spanClasses = idx === 0
                                                ? 'col-span-2 lg:col-span-7'
                                                : idx === 1
                                                    ? 'col-span-1 lg:col-span-5'
                                                    : idx === 2 || idx === 3 || idx === 4
                                                        ? 'col-span-1 lg:col-span-4'
                                                        : 'col-span-2 lg:col-span-7';
                                            const aspectClasses = idx === 0
                                                ? 'aspect-[16/10]'
                                                : idx === 5
                                                    ? 'aspect-[16/10]'
                                                    : idx === 1 || idx === 2
                                                        ? 'aspect-[4/5]'
                                                        : 'aspect-square';
                                            const tiltDeg = idx === 0
                                                ? '-0.4deg'
                                                : idx === 1
                                                    ? '1.1deg'
                                                    : idx === 2
                                                        ? '-0.9deg'
                                                        : idx === 3
                                                            ? '0.7deg'
                                                            : idx === 4
                                                                ? '-0.8deg'
                                                                : '0.4deg';
                                            return ((0, jsx_runtime_1.jsxs)("div", { onClick: () => {
                                                    if (!isTouchLoupeActiveRef.current)
                                                        setViewerIndex(idx);
                                                }, onTouchStart: (e) => startTouchLoupe(e, ph.src, ph.exif), onTouchMove: moveTouchLoupe, onTouchEnd: () => endTouchLoupe(idx), onMouseMove: (e) => {
                                                    const rect = e.currentTarget.getBoundingClientRect();
                                                    setLoupe({
                                                        active: true,
                                                        x: e.clientX,
                                                        y: e.clientY,
                                                        relX: ((e.clientX - rect.left) / rect.width) * 100,
                                                        relY: ((e.clientY - rect.top) / rect.height) * 100,
                                                        src: ph.src,
                                                        exif: ph.exif,
                                                    });
                                                }, onMouseLeave: () => setLoupe((prev) => ({ ...prev, active: false })), className: `${spanClasses} relative bg-[#0F0F0E] p-2 sm:p-2.5 border border-[#141413] shadow-lg group active:scale-[0.99] transition-transform`, style: { transform: `rotate(${tiltDeg})` }, children: [(0, jsx_runtime_1.jsx)(PrintPrimitives_1.ScotchTape, { className: "mx-auto -mt-4 mb-1.5 h-4 w-14 relative z-20" }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between text-[8px] font-mono text-amber-400/95 mb-1.5", children: [(0, jsx_runtime_1.jsx)("span", { className: "font-bold", children: ph.frame }), (0, jsx_runtime_1.jsx)("span", { className: "text-white/55 truncate ml-1", children: ph.date })] }), (0, jsx_runtime_1.jsxs)("div", { className: "relative", children: [(0, jsx_runtime_1.jsx)(WebGLHalftoneImage_1.WebGLHalftoneImage, { src: ph.src, alt: ph.title, aspectClassName: aspectClasses, imgClassName: ph.frame === '04A' ? 'object-[50%_72%] scale-[1.35]' : 'object-[50%_28%]' }), idx === 0 && ((0, jsx_runtime_1.jsx)("div", { className: "pointer-events-none absolute top-2 right-2 z-20 font-handwriting text-lg sm:text-xl text-[#D94C36] bg-[#FAF7F2]/90 px-2 py-0.5 rotate-3 border border-[#D94C36]/40 shadow-xs", children: "keeper frame \u2665" }))] })] }, ph.frame));
                                        }), (0, jsx_runtime_1.jsxs)("div", { className: "hidden lg:flex lg:col-span-5 flex-col justify-between bg-[#F6F1E5] border border-[#141413] p-6 space-y-5 shadow-md", children: [(0, jsx_runtime_1.jsxs)("div", { className: "space-y-2 border-b border-[#141413]/20 pb-4", children: [(0, jsx_runtime_1.jsx)("div", { className: "text-[9px] font-mono uppercase tracking-[0.2em] text-[#A84735] font-bold", children: "CONTACT SHEET LOG // 008" }), (0, jsx_runtime_1.jsx)("div", { className: "font-display text-2xl font-bold text-[#141413] leading-tight", children: "Six Frames From One Ordinary Perfect Week." })] }), (0, jsx_runtime_1.jsx)("p", { className: "font-serif text-sm leading-relaxed text-[#33312B] italic", children: "\u201CKeep the blurry corner frames alongside the posed portraits \u2014 those are the ones we argue over affectionately ten years from now.\u201D" }), (0, jsx_runtime_1.jsxs)("div", { className: "pt-2 border-t border-dashed border-[#141413]/30 flex items-center justify-between text-[10px] font-mono text-[#827C70]", children: [(0, jsx_runtime_1.jsx)("span", { children: "DARKROOM NOTES \u00B7 NBO" }), (0, jsx_runtime_1.jsx)("span", { className: "font-bold text-[#141413]", children: "6 / 6 ARCHIVED" })] })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "pt-3 border-t border-dashed border-[#141413]/30 flex items-center justify-between gap-2", children: [(0, jsx_runtime_1.jsxs)("span", { className: "font-handwriting text-2xl sm:text-3xl font-bold text-[#141413] -rotate-1", children: ["\u201CYou + Me = Always\u201D ", (0, jsx_runtime_1.jsx)("span", { className: "text-[#B52D28]", children: "\u2665" })] }), (0, jsx_runtime_1.jsx)("span", { className: "text-[9px] font-mono uppercase tracking-widest text-[#827C70] shrink-0", children: "ROLL 008 // NBO" })] })] })] }) }), loupe.active && ((0, jsx_runtime_1.jsx)("div", { "aria-hidden": "true", className: "pointer-events-none fixed z-[9995]", style: {
                    left: Math.max(12, Math.min(window.innerWidth - 156, loupe.x - 72)),
                    top: Math.max(12, loupe.y - 165),
                    width: 144,
                    height: 144,
                }, children: (0, jsx_runtime_1.jsx)("div", { className: "w-full h-full rounded-full border-4 border-[#141413] ring-2 ring-[#D9F044] shadow-[0_20px_50px_rgba(0,0,0,0.85)] overflow-hidden relative bg-black", style: {
                        backgroundImage: `url(${loupe.src})`,
                        backgroundSize: '250%',
                        backgroundPosition: `${loupe.relX}% ${loupe.relY}%`,
                        backgroundRepeat: 'no-repeat',
                    }, children: (0, jsx_runtime_1.jsx)("div", { className: "absolute bottom-2 inset-x-0 text-center", children: (0, jsx_runtime_1.jsx)("span", { className: "bg-black/85 text-[#D9F044] font-mono text-[8px] px-1.5 py-0.5", children: loupe.exif }) }) }) })), viewerIndex !== null && CONTACT_PRINTS[viewerIndex] && ((0, jsx_runtime_1.jsxs)("div", { role: "dialog", "aria-modal": "true", "aria-label": CONTACT_PRINTS[viewerIndex].title, className: "fixed inset-0 z-[240] bg-[#111110]/97 text-[#F3EFE6] flex flex-col justify-between p-4 sm:p-6 animate-in fade-in duration-200", style: { paddingBottom: 'max(18px, env(safe-area-inset-bottom))' }, onClick: () => setViewerIndex(null), onTouchStart: (e) => {
                    viewerSwipeStartXRef.current = e.touches[0].clientX;
                }, onTouchEnd: (e) => {
                    const dx = e.changedTouches[0].clientX - viewerSwipeStartXRef.current;
                    if (dx > 50) {
                        setViewerIndex((i) => (i === null ? null : (i - 1 + CONTACT_PRINTS.length) % CONTACT_PRINTS.length));
                    }
                    else if (dx < -50) {
                        setViewerIndex((i) => (i === null ? null : (i + 1) % CONTACT_PRINTS.length));
                    }
                }, children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between text-xs font-mono pb-2 gap-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2 min-w-0", children: [(0, jsx_runtime_1.jsxs)("span", { className: "text-[#D9F044] font-bold shrink-0", children: [viewerIndex + 1, " / ", CONTACT_PRINTS.length] }), (0, jsx_runtime_1.jsx)("span", { className: "text-white/45 truncate text-[10px]", children: CONTACT_PRINTS[viewerIndex].exif })] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setViewerIndex(null), className: "p-2 border border-white/30 bg-[#141413] text-white hover:bg-white hover:text-[#141413] cursor-pointer min-w-[44px] min-h-[44px] flex items-center justify-center shrink-0", "aria-label": "Close viewer", children: (0, jsx_runtime_1.jsx)(lucide_react_1.X, { size: 18 }) })] }), (0, jsx_runtime_1.jsx)("div", { onClick: (e) => e.stopPropagation(), className: "flex-1 flex items-center justify-center relative py-2 min-h-0", children: (0, jsx_runtime_1.jsx)("img", { src: CONTACT_PRINTS[viewerIndex].src, alt: CONTACT_PRINTS[viewerIndex].title, className: "max-h-full max-w-full object-contain border border-white/15 shadow-2xl" }) }), (0, jsx_runtime_1.jsxs)("div", { onClick: (e) => e.stopPropagation(), className: "pt-3 space-y-3 max-w-2xl mx-auto w-full", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between gap-3", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setViewerIndex((i) => (i === null ? null : (i - 1 + CONTACT_PRINTS.length) % CONTACT_PRINTS.length)), className: "min-w-[44px] min-h-[44px] flex items-center justify-center border border-white/20 text-white/80 hover:text-[#D9F044] hover:border-[#D9F044] cursor-pointer shrink-0", "aria-label": "Previous photo", children: (0, jsx_runtime_1.jsx)(lucide_react_1.ChevronLeft, { size: 20 }) }), (0, jsx_runtime_1.jsxs)("div", { className: "text-center min-w-0", children: [(0, jsx_runtime_1.jsx)("div", { className: "font-serif italic text-base sm:text-xl text-[#F3EFE6] truncate", children: CONTACT_PRINTS[viewerIndex].title }), (0, jsx_runtime_1.jsx)("div", { className: "text-xs text-white/75 line-clamp-2 mt-0.5", children: CONTACT_PRINTS[viewerIndex].caption }), (0, jsx_runtime_1.jsxs)("div", { className: "text-[10px] font-mono text-white/50 mt-0.5", children: ["\u2014 Slappy Archive, ", CONTACT_PRINTS[viewerIndex].date] })] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setViewerIndex((i) => (i === null ? null : (i + 1) % CONTACT_PRINTS.length)), className: "min-w-[44px] min-h-[44px] flex items-center justify-center border border-white/20 text-white/80 hover:text-[#D9F044] hover:border-[#D9F044] cursor-pointer shrink-0", "aria-label": "Next photo", children: (0, jsx_runtime_1.jsx)(lucide_react_1.ChevronRight, { size: 20 }) })] }), (0, jsx_runtime_1.jsx)("div", { className: "flex items-center justify-center gap-2 overflow-x-auto py-1 border-t border-white/15 pt-2.5 no-scrollbar", children: CONTACT_PRINTS.map((thumb, idx) => ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setViewerIndex(idx), className: `w-12 h-14 shrink-0 overflow-hidden border transition-[transform,opacity,border-color] duration-200 cursor-pointer ${viewerIndex === idx
                                        ? 'border-[#D9F044] ring-2 ring-[#D9F044]/40 scale-105 opacity-100'
                                        : 'border-white/25 opacity-55 hover:opacity-90'}`, children: (0, jsx_runtime_1.jsx)("img", { src: thumb.src, alt: thumb.title, className: "w-full h-full object-cover" }) }, thumb.frame))) })] })] })), (0, jsx_runtime_1.jsxs)("section", { className: "editorial-reveal max-w-7xl mx-auto px-3 sm:px-6 lg:px-10 py-14 sm:py-20 space-y-6 relative", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-end justify-between border-b-2 border-[#141413] pb-5 relative overflow-hidden", children: [(0, jsx_runtime_1.jsx)("div", { "aria-hidden": "true", className: "hidden sm:block pointer-events-none select-none font-display text-7xl font-black editorial-stroke-dark absolute right-32 bottom-1", children: "VOL. 01" }), (0, jsx_runtime_1.jsxs)("div", { className: "relative z-10", children: [(0, jsx_runtime_1.jsx)("div", { className: "text-[9px] font-mono uppercase tracking-[0.22em] text-[#827C70] font-bold mb-1", children: "TABLE OF CONTENTS // CHAPTERS 02\u201308" }), (0, jsx_runtime_1.jsx)("div", { className: "font-display text-3xl sm:text-5xl font-black tracking-tight uppercase leading-[0.86]", children: "THE SLAPPY" }), (0, jsx_runtime_1.jsx)("div", { className: "font-display italic text-4xl sm:text-6xl text-[#B52D28] leading-[0.9] mt-0.5", children: "INDEX" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "relative bg-[#FAF7F2] border border-[#141413] p-1.5 pb-3 shadow-lg rotate-6 w-20 sm:w-28 shrink-0 z-10", children: [(0, jsx_runtime_1.jsx)(PrintPrimitives_1.ScotchTape, { className: "mx-auto -mt-3 mb-1 h-3 w-10" }), (0, jsx_runtime_1.jsx)("div", { className: "aspect-[4/5] bg-[#141413] overflow-hidden", children: (0, jsx_runtime_1.jsx)("img", { src: editorialMedia_1.OUR_PHOTOS.photo03, alt: "Slappy snapshot", className: "w-full h-full object-cover object-[50%_72%] scale-[1.35]" }) })] })] }), (0, jsx_runtime_1.jsx)("div", { className: "divide-y divide-[#141413]/25 border-b border-[#141413]/25", onMouseLeave: () => setHoveredVolume(null), children: VOLUMES.map((vol) => ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => onNavigate(vol.id), onMouseEnter: () => setHoveredVolume(vol), onMouseMove: (e) => {
                                const dx = e.clientX - prevCursorXRef.current;
                                prevCursorXRef.current = e.clientX;
                                const tilt = Math.max(-9, Math.min(9, dx * 0.45));
                                setTocCursor({ x: e.clientX, y: e.clientY, tilt });
                            }, className: "w-full min-h-[60px] py-4 sm:py-5 px-1.5 sm:px-3 flex items-baseline text-left group cursor-pointer hover:bg-[#EAE4D7]/75 active:bg-[#E2DAC7] transition-colors", children: [(0, jsx_runtime_1.jsx)("span", { className: "font-display text-3xl sm:text-5xl font-black text-[#141413] group-hover:text-[#B52D28] transition-colors tabular-nums w-12 sm:w-20 shrink-0 leading-none", children: vol.num }), (0, jsx_runtime_1.jsx)("span", { className: "font-editorial italic text-[26px] sm:text-5xl text-[#141413] group-hover:text-[#B52D28] transition-colors shrink-0 leading-none", children: vol.title }), (0, jsx_runtime_1.jsx)("span", { className: "dotted-leader" }), (0, jsx_runtime_1.jsxs)("span", { className: "font-mono text-xs sm:text-sm font-bold text-[#141413] shrink-0 flex items-center gap-1.5 tabular-nums justify-end", children: [(0, jsx_runtime_1.jsx)("span", { children: vol.page }), (0, jsx_runtime_1.jsx)(lucide_react_1.ArrowUpRight, { size: 15, className: "text-[#827C70] group-hover:text-[#B52D28] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" })] })] }, vol.id))) }), (0, jsx_runtime_1.jsx)("div", { className: "pt-4 text-center font-handwriting text-3xl sm:text-4xl text-[#B52D28] -rotate-2", children: "Our Story Continues..." })] }), (0, jsx_runtime_1.jsx)("section", { className: "editorial-reveal max-w-7xl mx-auto px-3 sm:px-6 lg:px-10 pb-10", children: (0, jsx_runtime_1.jsxs)("div", { className: "relative border border-[#141413] bg-[#141413] overflow-hidden min-h-[440px] sm:min-h-[540px] flex flex-col justify-between shadow-[0_24px_55px_-22px_rgba(20,20,19,0.45)]", children: [(0, jsx_runtime_1.jsx)("img", { src: editorialMedia_1.OUR_PHOTOS.flowersGive, alt: "Forever edition closing photograph", className: "absolute inset-0 w-full h-full object-cover object-[50%_24%] grayscale-[25%] contrast-[1.08] brightness-[0.9]" }), (0, jsx_runtime_1.jsx)("div", { className: "absolute inset-0 bg-gradient-to-b from-[#141413]/25 via-[#141413]/20 to-[#141413]/92 pointer-events-none" }), (0, jsx_runtime_1.jsxs)("div", { className: "relative z-10 bg-[#EAE4D7] torn-paper-bottom px-6 sm:px-12 pt-8 sm:pt-10 pb-12 sm:pb-14 text-center overflow-hidden", children: [(0, jsx_runtime_1.jsx)("div", { "aria-hidden": "true", className: "pointer-events-none select-none font-display text-5xl sm:text-8xl font-black uppercase tracking-tighter editorial-stroke-dark absolute inset-x-0 top-2", children: "FOREVER" }), (0, jsx_runtime_1.jsxs)("div", { className: "relative z-10 space-y-2", children: [(0, jsx_runtime_1.jsx)("div", { className: "text-[9px] font-mono uppercase tracking-[0.22em] text-[#827C70] font-bold", children: "CLOSING PAGE // END OF ISSUE 08" }), (0, jsx_runtime_1.jsxs)("h2", { className: "font-display text-4xl sm:text-6xl font-black tracking-tight text-[#141413] leading-[0.92]", children: ["A little chaos.", (0, jsx_runtime_1.jsx)("br", {}), (0, jsx_runtime_1.jsx)("span", { className: "italic font-normal text-[#A84735]", children: "A lot of us." })] })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "relative z-20 p-5 sm:p-8 flex items-end justify-between gap-4 text-[#F3EFE6]", children: [(0, jsx_runtime_1.jsxs)("div", { className: "space-y-1.5", children: [(0, jsx_runtime_1.jsx)("div", { className: "font-handwriting text-2xl sm:text-3xl text-[#F3EFE6] -rotate-2 drop-shadow", children: "Still choosing you. Always." }), (0, jsx_runtime_1.jsxs)("div", { className: "text-[10px] font-mono uppercase tracking-[0.18em] flex flex-wrap items-center gap-x-2", children: [(0, jsx_runtime_1.jsx)("span", { children: "VOL. 01 // ISSUE 08" }), (0, jsx_runtime_1.jsx)("span", { className: "text-[#D9F044] font-bold", children: "FOREVER EDITION" })] })] }), (0, jsx_runtime_1.jsx)("div", { className: "w-10 h-10 border border-white/25 bg-[#141413]/75 flex items-center justify-center shrink-0", children: (0, jsx_runtime_1.jsx)("span", { className: "font-handwriting text-3xl text-[#D94C36] leading-none", children: "\u2665" }) })] })] }) }), hoveredVolume && !prefersReducedMotion && ((0, jsx_runtime_1.jsx)("div", { "aria-hidden": "true", className: "pointer-events-none fixed z-[9980] hidden lg:block transition-transform duration-150 ease-out", style: {
                    left: Math.min(window.innerWidth - 200, tocCursor.x + 28),
                    top: Math.max(20, Math.min(window.innerHeight - 260, tocCursor.y - 95)),
                    transform: `rotate(${tocCursor.tilt - 2.5}deg)`,
                }, children: (0, jsx_runtime_1.jsxs)("div", { className: "bg-[#FAF7F2] border border-[#141413] p-2 shadow-2xl w-44", children: [(0, jsx_runtime_1.jsx)(PrintPrimitives_1.ScotchTape, { className: "mx-auto -mt-4 mb-1 h-4 w-14" }), (0, jsx_runtime_1.jsx)("div", { className: "aspect-[4/5] bg-[#141413] overflow-hidden", children: (0, jsx_runtime_1.jsx)("img", { src: hoveredVolume.previewImg, alt: hoveredVolume.title, className: "w-full h-full object-cover" }) }), (0, jsx_runtime_1.jsxs)("div", { className: "pt-1.5 flex items-center justify-between text-[9px] font-mono font-bold text-[#141413]", children: [(0, jsx_runtime_1.jsx)("span", { children: hoveredVolume.num }), (0, jsx_runtime_1.jsx)("span", { children: hoveredVolume.page })] })] }) }))] }));
};
exports.LivingGridHome = LivingGridHome;
