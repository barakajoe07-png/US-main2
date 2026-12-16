"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SiteHeader = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const lucide_react_1 = require("lucide-react");
const FirebaseProvider_1 = require("../FirebaseProvider");
const UserIdentityContext_1 = require("../../context/UserIdentityContext");
const NAV_ITEMS = [
    { id: 'index', label: 'Index', num: '01', desc: 'The living grid — magazine front page' },
    { id: 'sound', label: 'The Sound', num: '02', desc: 'Curated vinyl record room & mood channels' },
    { id: 'gazette', label: 'The Gazette', num: '03', desc: 'Fictional couple newspaper & living lore' },
    { id: 'letters', label: 'The Letters', num: '04', desc: 'Sealed correspondence & time capsules' },
    { id: 'atlas', label: 'The Atlas', num: '05', desc: 'Travel journal & spots we owe each other' },
    { id: 'playground', label: 'Playground', num: '06', desc: 'Intimate arcade & two-player challenges' },
    { id: 'about', label: 'About Us', num: '07', desc: 'Glossary, constitution & couple manifesto' },
    { id: 'archive', label: 'The Archive', num: '08', desc: 'Photographic film box, wheel & contact sheets' },
];
const SiteHeader = ({ activeSection, onSelectSection, isPlayingMusic, onToggleMusic, currentTrackTitle = 'Bed Peace & Sweet Herbs', onOpenEditorAI, onOpenComm, customSections = [], }) => {
    const { user, signIn, signOut } = (0, FirebaseProvider_1.useFirebase)();
    const { identity, switchIdentity, authUser, isAdmin, logoutSession } = (0, UserIdentityContext_1.useUserIdentity)();
    const [showProfileMenu, setShowProfileMenu] = (0, react_1.useState)(false);
    const [cmdOpen, setCmdOpen] = (0, react_1.useState)(false);
    const [mobileDrawerOpen, setMobileDrawerOpen] = (0, react_1.useState)(false);
    const [cmdQuery, setCmdQuery] = (0, react_1.useState)('');
    const cmdInputRef = (0, react_1.useRef)(null);
    const dynamicNavItems = [
        ...NAV_ITEMS,
        ...(isAdmin
            ? [{ id: 'admin', label: 'Admin', num: '09', desc: 'Kimi AI, chat lock, accounts & studio' }]
            : []),
        ...customSections.map((cs) => ({
            id: cs.id,
            label: cs.title,
            num: cs.num,
            desc: cs.subtitle,
        })),
    ];
    // Body scroll lock & Escape handler for Mobile SLAPPY INDEX drawer
    (0, react_1.useEffect)(() => {
        if (!mobileDrawerOpen)
            return;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const onKey = (e) => {
            if (e.key === 'Escape')
                setMobileDrawerOpen(false);
        };
        window.addEventListener('keydown', onKey);
        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener('keydown', onKey);
        };
    }, [mobileDrawerOpen]);
    const activeNavMeta = dynamicNavItems.find((n) => n.id === activeSection) || dynamicNavItems[0];
    // ⌘K / Ctrl+K to toggle command palette
    (0, react_1.useEffect)(() => {
        const handler = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                setCmdOpen((prev) => !prev);
                setCmdQuery('');
            }
            if (e.key === 'Escape' && cmdOpen) {
                setCmdOpen(false);
            }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [cmdOpen]);
    // Auto-focus the search input when palette opens
    (0, react_1.useEffect)(() => {
        if (cmdOpen) {
            const t = setTimeout(() => cmdInputRef.current?.focus(), 60);
            return () => clearTimeout(t);
        }
    }, [cmdOpen]);
    const filteredNav = dynamicNavItems.filter((n) => !cmdQuery ||
        n.label.toLowerCase().includes(cmdQuery.toLowerCase()) ||
        n.desc.toLowerCase().includes(cmdQuery.toLowerCase()));
    const handleNavSelect = (id) => {
        onSelectSection(id);
        setCmdOpen(false);
        setCmdQuery('');
    };
    return ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsxs)("header", { className: "sticky top-0 z-50 bg-[#F0EBDD]/95 backdrop-blur-md border-b border-[#BEB4A4]/50", children: [(0, jsx_runtime_1.jsxs)("div", { className: "hidden lg:flex items-center justify-between px-6 py-1 border-b border-[#BEB4A4]/30 text-[10px] tracking-wider text-[#77766f] font-mono", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-4", children: [(0, jsx_runtime_1.jsxs)("span", { className: "flex items-center gap-1.5 font-semibold text-[#171714]", children: [(0, jsx_runtime_1.jsx)("span", { className: "inline-flex rounded-full h-2 w-2 bg-emerald-600" }), "SLAPPY'S INDEX\u00AE"] }), (0, jsx_runtime_1.jsx)("span", { children: "// VOL. 001 \u00B7 ALWAYS OPEN" }), (0, jsx_runtime_1.jsx)("span", { className: "hidden xl:inline", children: "// LAT 34.05\u00B0N \u00B7 LON 118.24\u00B0W" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-6", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: onToggleMusic, className: "flex items-center gap-1.5 hover:text-[#1F1B18] transition-colors cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Disc3, { size: 11, className: isPlayingMusic ? 'animate-spin text-[#7D3C46]' : '' }), (0, jsx_runtime_1.jsx)("span", { className: "truncate max-w-[180px]", children: isPlayingMusic ? `PLAYING: ${currentTrackTitle}` : 'RADIO: PAUSED' })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => { setCmdOpen(true); setCmdQuery(''); }, className: "flex items-center gap-1 hover:text-[#1F1B18] transition-colors cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Command, { size: 10 }), (0, jsx_runtime_1.jsx)("span", { children: "K" })] }), (0, jsx_runtime_1.jsx)("span", { children: "99% UNSERIOUS" })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "max-w-7xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-3", style: { paddingTop: 'max(10px, env(safe-area-inset-top))' }, children: [(0, jsx_runtime_1.jsx)("div", { className: "flex items-center gap-2 min-w-0 flex-1 xl:flex-none", children: (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => onSelectSection('index'), className: "text-left group cursor-pointer min-w-0 max-w-full active:scale-[0.99] transition-transform", children: [(0, jsx_runtime_1.jsxs)("div", { className: "font-display text-sm sm:text-lg xl:text-xl font-bold tracking-tight text-[#171714] group-hover:text-[#8E3542] transition-colors flex items-center gap-1.5 whitespace-nowrap truncate", children: [(0, jsx_runtime_1.jsx)("span", { className: "truncate", children: "MR. & MRS. SLAPPY" }), (0, jsx_runtime_1.jsx)("span", { className: "hidden sm:inline text-[9px] font-mono font-normal uppercase tracking-widest px-1.5 py-0.5 bg-[#D9F044] text-[#171714] border border-[#171714] shrink-0", children: activeNavMeta.num })] }), (0, jsx_runtime_1.jsx)("div", { className: "text-[8px] sm:text-[10px] font-mono uppercase tracking-widest text-[#77766f] -mt-0.5 truncate", children: "An Internet of Two People" })] }) }), (0, jsx_runtime_1.jsx)("nav", { "aria-label": "Primary navigation", className: "hidden xl:flex items-center gap-1.5 2xl:gap-3 text-xs font-medium text-[#6B615A]", children: dynamicNavItems.map((item) => {
                                    const isActive = activeSection === item.id;
                                    return ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => onSelectSection(item.id), className: `relative py-1 px-1 pressable group flex items-center gap-1 whitespace-nowrap cursor-pointer ${isActive
                                            ? 'text-[#1F1B18] font-bold'
                                            : 'text-[#6B615A] hover:text-[#1F1B18]'}`, children: [(0, jsx_runtime_1.jsx)("span", { className: "text-[9px] font-mono text-[#8A8078] group-hover:text-[#7D3C46]", children: item.num }), (0, jsx_runtime_1.jsx)("span", { children: item.label }), isActive && ((0, jsx_runtime_1.jsx)("span", { "aria-hidden": "true", className: "absolute left-1 right-1 -bottom-1.5 h-[2px] bg-[#1F1B18]" }))] }, item.id));
                                }) }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-1.5 sm:gap-2 shrink-0", children: [onOpenComm && ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: onOpenComm, className: "min-h-[38px] min-w-[40px] px-2.5 py-1.5 text-[11px] font-mono font-bold bg-[#171714] text-[#D9F044] hover:bg-[#D9F044] hover:text-[#171714] pressable border border-[#171714] flex items-center justify-center gap-1.5 cursor-pointer group", "aria-label": "Open Chat & Call", children: [(0, jsx_runtime_1.jsx)("span", { className: "w-1.5 h-1.5 rounded-full bg-[#D9F044] group-hover:bg-[#171714]" }), (0, jsx_runtime_1.jsx)(lucide_react_1.MessageCircle, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { className: "hidden 2xl:inline", children: "CHAT & CALL" })] })), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => { setCmdOpen(true); setCmdQuery(''); }, "aria-label": "Open command palette (\u2318K)", className: "hidden sm:flex w-8 h-8 border border-[#171714]/30 bg-[#FAF7F2] hover:bg-white items-center justify-center pressable cursor-pointer text-[#6B615A] hover:text-[#1F1B18]", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Search, { size: 13 }) }), onOpenEditorAI && ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: onOpenEditorAI, className: "hidden md:flex px-2.5 py-1.5 text-xs font-mono font-medium border border-[#171714]/30 bg-[#FAF7F2] hover:bg-white text-[#1F1B18] items-center gap-1.5 pressable cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Sparkles, { size: 12, className: "text-[#8E3542]" }), (0, jsx_runtime_1.jsx)("span", { children: "Editor" })] })), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: onToggleMusic, "aria-label": isPlayingMusic ? 'Pause Music' : 'Play Music', className: `hidden sm:flex w-8 h-8 border items-center justify-center pressable cursor-pointer ${isPlayingMusic
                                            ? 'bg-[#1F1B18] text-[#FAF7F2] border-[#1F1B18]'
                                            : 'bg-[#FAF7F2] text-[#1F1B18] border-[#171714]/30 hover:border-[#1F1B18]'}`, children: (0, jsx_runtime_1.jsx)(lucide_react_1.Disc3, { size: 14, className: isPlayingMusic ? 'animate-spin' : '' }) }), (0, jsx_runtime_1.jsxs)("div", { className: "relative", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setShowProfileMenu(!showProfileMenu), "aria-expanded": showProfileMenu, "aria-label": `Switch identity (${identity})`, className: `min-h-[38px] min-w-[38px] px-2.5 py-1.5 text-[11px] font-mono font-bold border pressable flex items-center justify-center gap-1.5 cursor-pointer ${identity === 'Mr. Slappy'
                                                    ? 'bg-[#171714] text-[#D9F044] border-[#171714]'
                                                    : 'bg-[#8E3542] text-white border-[#8E3542]'}`, children: [identity === 'Mr. Slappy' ? (0, jsx_runtime_1.jsx)(lucide_react_1.Crown, { size: 13 }) : (0, jsx_runtime_1.jsx)(lucide_react_1.Sparkles, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { className: "hidden 2xl:inline", children: identity })] }), showProfileMenu && ((0, jsx_runtime_1.jsxs)("div", { className: "absolute right-0 top-11 z-50 p-3.5 bg-[#FAF7F2] text-[#171714] border border-[#171714] shadow-[0_18px_40px_-10px_rgba(20,20,19,0.35)] w-64 space-y-2.5 dialog-enter origin-top-right", children: [(0, jsx_runtime_1.jsxs)("div", { className: "text-[10px] font-mono tracking-widest text-[#77766f] uppercase font-bold border-b border-[#BEB4A4]/60 pb-1.5 flex items-center justify-between", children: [(0, jsx_runtime_1.jsx)("span", { children: "DEVICE IDENTITY" }), (0, jsx_runtime_1.jsx)("span", { className: "text-emerald-700 font-bold", children: "ACTIVE" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "text-xs text-[#393832]", children: ["Signed in as ", (0, jsx_runtime_1.jsx)("strong", { className: "font-bold text-[#171714]", children: identity }), "."] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-1.5 pt-1", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => {
                                                                    switchIdentity('Mr. Slappy');
                                                                    setShowProfileMenu(false);
                                                                }, className: `w-full text-left p-2.5 border text-xs font-mono flex items-center justify-between pressable cursor-pointer ${identity === 'Mr. Slappy'
                                                                    ? 'bg-[#171714] text-[#D9F044] border-[#171714] font-bold'
                                                                    : 'bg-white border-[#171714]/15 hover:border-[#171714] text-[#171714]'}`, children: [(0, jsx_runtime_1.jsxs)("span", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Crown, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: "Mr. Slappy" })] }), identity === 'Mr. Slappy' && (0, jsx_runtime_1.jsx)(lucide_react_1.Check, { size: 13 })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => {
                                                                    switchIdentity('Mrs. Slappy');
                                                                    setShowProfileMenu(false);
                                                                }, className: `w-full text-left p-2.5 border text-xs font-mono flex items-center justify-between pressable cursor-pointer ${identity === 'Mrs. Slappy'
                                                                    ? 'bg-[#8E3542] text-white border-[#8E3542] font-bold'
                                                                    : 'bg-white border-[#171714]/15 hover:border-[#171714] text-[#171714]'}`, children: [(0, jsx_runtime_1.jsxs)("span", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Sparkles, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: "Mrs. Slappy" })] }), identity === 'Mrs. Slappy' && (0, jsx_runtime_1.jsx)(lucide_react_1.Check, { size: 13 })] })] }), authUser && ((0, jsx_runtime_1.jsxs)("div", { className: "pt-2 border-t border-[#BEB4A4]/40 space-y-2", children: [(0, jsx_runtime_1.jsxs)("div", { className: "text-[10px] font-mono text-[#77766f] truncate", children: ["Account: @", authUser.username] }), isAdmin && ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => {
                                                                    onSelectSection('admin');
                                                                    setShowProfileMenu(false);
                                                                }, className: "w-full p-2 border border-[#141413] bg-[#D9F044] text-[#141413] font-mono text-[11px] font-bold flex items-center justify-center gap-1.5", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.ShieldCheck, { size: 13 }), " OPEN 09 ADMIN"] })), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => {
                                                                    setShowProfileMenu(false);
                                                                    void logoutSession();
                                                                }, className: "w-full p-2 border border-[#B52D28]/40 text-[#B52D28] hover:bg-[#B52D28] hover:text-white font-mono text-[11px] font-bold flex items-center justify-center gap-1.5", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.LogOut, { size: 12 }), " SIGN OUT"] })] })), user && ((0, jsx_runtime_1.jsxs)("div", { className: "pt-2 border-t border-[#BEB4A4]/40 text-[9px] font-mono text-[#77766f] truncate", children: ["Google sync: ", user.displayName || user.email] }))] }))] }), user ? ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => void signOut(), className: "hidden md:flex px-2.5 py-1.5 text-xs font-mono text-[#171714] border border-[#171714]/30 bg-[#FAF7F2] hover:bg-white transition-colors items-center gap-1.5 whitespace-nowrap cursor-pointer", children: [(0, jsx_runtime_1.jsx)("span", { className: "max-w-[60px] truncate", children: user.displayName?.split(' ')[0] || 'Synced' }), (0, jsx_runtime_1.jsx)(lucide_react_1.LogOut, { size: 12, className: "text-[#8E3542]" })] })) : ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => void signIn(), className: "hidden md:flex px-2.5 py-1.5 text-xs font-mono font-medium text-[#F3EFE6] bg-[#171714] hover:bg-[#33312B] transition-colors items-center gap-1.5 whitespace-nowrap cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.LogIn, { size: 12 }), (0, jsx_runtime_1.jsx)("span", { children: "Sync" })] })), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setMobileDrawerOpen(true), className: "xl:hidden min-h-[38px] px-3 py-1.5 text-[10px] font-mono font-bold bg-[#171714] text-[#D9F044] hover:bg-[#D9F044] hover:text-[#171714] border border-[#171714] flex items-center justify-center gap-1.5 cursor-pointer shrink-0 pressable", "aria-label": "Open SLAPPY INDEX navigation", children: [(0, jsx_runtime_1.jsx)("span", { children: "INDEX" }), (0, jsx_runtime_1.jsx)(lucide_react_1.Menu, { size: 13 })] })] })] })] }), mobileDrawerOpen && ((0, jsx_runtime_1.jsxs)("div", { className: "fixed inset-0 z-[220] bg-[#111110]/92 backdrop-blur-md flex flex-col justify-center items-center p-4 sm:p-8 overflow-y-auto animate-in fade-in", style: { paddingBottom: 'max(24px, env(safe-area-inset-bottom))' }, role: "dialog", "aria-modal": "true", "aria-label": "SLAPPY INDEX navigation drawer", onClick: () => setMobileDrawerOpen(false), children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setMobileDrawerOpen(false), className: "fixed top-4 right-4 z-30 p-2.5 border border-white/30 bg-[#141413] text-[#F3EFE6] hover:bg-white hover:text-[#141413] cursor-pointer min-w-[44px] min-h-[44px] flex items-center justify-center", "aria-label": "Close index drawer", children: (0, jsx_runtime_1.jsx)(lucide_react_1.X, { size: 20 }) }), (0, jsx_runtime_1.jsxs)("div", { onClick: (e) => e.stopPropagation(), className: "w-full max-w-md torn-paper-sheet bg-[#EFE9DA] text-[#141413] px-6 sm:px-8 py-9 shadow-[0_30px_80px_rgba(0,0,0,0.85)] space-y-5 relative my-auto drawer-enter", children: [(0, jsx_runtime_1.jsxs)("div", { className: "space-y-1 border-b border-[#141413]/30 pb-3", children: [(0, jsx_runtime_1.jsx)("svg", { width: "36", height: "24", viewBox: "0 0 36 24", className: "text-[#B52D28] -rotate-6 mb-1", children: (0, jsx_runtime_1.jsx)("path", { d: "M4,20 L2,6 L11,14 L18,3 L25,14 L34,6 L32,20 Z", fill: "none", stroke: "currentColor", strokeWidth: "2.2", strokeLinejoin: "round" }) }), (0, jsx_runtime_1.jsxs)("div", { className: "font-display text-3xl sm:text-4xl font-black tracking-tight flex items-baseline gap-2", children: [(0, jsx_runtime_1.jsx)("span", { children: "SLAPPY" }), (0, jsx_runtime_1.jsx)("span", { className: "italic text-[#A84735] font-normal", children: "INDEX" })] })] }), (0, jsx_runtime_1.jsx)("div", { className: "divide-y divide-[#141413]/20 max-h-[52vh] overflow-y-auto", children: dynamicNavItems.map((item) => {
                                    const isActive = activeSection === item.id;
                                    return ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => {
                                            onSelectSection(item.id);
                                            setMobileDrawerOpen(false);
                                        }, className: "w-full py-2.5 flex items-center justify-between text-left group cursor-pointer active:bg-[#E2DAC7]", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-baseline gap-3", children: [(0, jsx_runtime_1.jsx)("span", { className: `font-mono text-sm font-bold w-6 shrink-0 ${isActive ? 'text-[#A84735]' : 'text-[#827C70]'}`, children: item.num }), (0, jsx_runtime_1.jsx)("span", { className: `font-display text-xl font-bold ${isActive ? 'text-[#A84735] underline' : 'text-[#141413]'}`, children: item.label })] }), (0, jsx_runtime_1.jsx)("span", { className: "font-mono text-sm text-[#827C70] group-hover:text-[#141413]", children: "\u203A" })] }, item.id));
                                }) }), (0, jsx_runtime_1.jsxs)("div", { className: "pt-3 border-t border-[#141413]/20 grid grid-cols-2 gap-2 text-[11px] font-mono", children: [onOpenEditorAI && ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => {
                                            setMobileDrawerOpen(false);
                                            onOpenEditorAI();
                                        }, className: "p-2.5 border border-[#141413] bg-white text-[#141413] font-bold flex items-center justify-center gap-1.5 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Sparkles, { size: 12, className: "text-[#A84735]" }), (0, jsx_runtime_1.jsx)("span", { children: "EDITOR AI" })] })), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: onToggleMusic, className: "p-2.5 border border-[#141413] bg-[#141413] text-[#D9F044] font-bold flex items-center justify-center gap-1.5 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Disc3, { size: 12, className: isPlayingMusic ? 'animate-spin' : '' }), (0, jsx_runtime_1.jsx)("span", { children: isPlayingMusic ? 'PAUSE' : 'PLAY' })] }), authUser && ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => {
                                            setMobileDrawerOpen(false);
                                            void logoutSession();
                                        }, className: "col-span-2 p-2 border border-[#B52D28]/40 text-[#B52D28] font-bold flex items-center justify-center gap-1.5 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.LogOut, { size: 12 }), (0, jsx_runtime_1.jsxs)("span", { children: ["SIGN OUT (@", authUser.username, ")"] })] }))] }), (0, jsx_runtime_1.jsx)("div", { className: "pt-2 text-center font-handwriting text-2xl text-[#B52D28] font-bold -rotate-2", children: "Xoxo \u2665" })] })] })), cmdOpen && ((0, jsx_runtime_1.jsxs)("div", { className: "fixed inset-0 z-[200] flex items-start justify-center pt-[12vh] px-4", role: "dialog", "aria-modal": "true", "aria-label": "Navigation command palette", children: [(0, jsx_runtime_1.jsx)("div", { className: "absolute inset-0 bg-[#20201e]/45 backdrop-blur-sm", onClick: () => setCmdOpen(false) }), (0, jsx_runtime_1.jsxs)("div", { className: "relative w-full max-w-lg bg-[#141413] text-[#F3EFE6] border border-[#F3EFE6]/25 shadow-2xl overflow-hidden", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-3 px-5 py-4 border-b border-white/10", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Search, { size: 16, className: "text-white/40 shrink-0" }), (0, jsx_runtime_1.jsx)("input", { ref: cmdInputRef, type: "text", placeholder: "Navigate to\u2026", value: cmdQuery, onChange: (e) => setCmdQuery(e.target.value), className: "flex-1 bg-transparent text-[#f1efe8] placeholder-white/30 text-sm font-mono focus:outline-none" }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setCmdOpen(false), className: "text-white/40 hover:text-white/80 transition-colors cursor-pointer", children: (0, jsx_runtime_1.jsx)(lucide_react_1.X, { size: 16 }) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "py-2 max-h-[380px] overflow-y-auto", children: [filteredNav.length === 0 && ((0, jsx_runtime_1.jsxs)("div", { className: "px-5 py-4 text-sm text-white/30 font-mono", children: ["No results for \u201C", cmdQuery, "\u201D"] })), filteredNav.map((item) => {
                                        const isActive = activeSection === item.id;
                                        return ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => handleNavSelect(item.id), className: `w-full flex items-center gap-4 px-5 py-3 text-left transition-colors cursor-pointer group ${isActive ? 'bg-white/10' : 'hover:bg-white/5'}`, children: [(0, jsx_runtime_1.jsx)("span", { className: "text-[11px] font-mono text-white/30 w-6 shrink-0", children: item.num }), (0, jsx_runtime_1.jsxs)("div", { className: "flex-1 min-w-0", children: [(0, jsx_runtime_1.jsx)("div", { className: `text-sm font-semibold ${isActive ? 'text-[#d9f46b]' : 'text-[#f1efe8] group-hover:text-white'}`, children: item.label }), (0, jsx_runtime_1.jsx)("div", { className: "text-[11px] font-mono text-white/35 truncate mt-0.5", children: item.desc })] }), isActive && ((0, jsx_runtime_1.jsx)("span", { className: "text-[9px] font-mono text-[#d9f46b] border border-[#d9f46b]/30 px-1.5 py-0.5 rounded shrink-0", children: "CURRENT" }))] }, item.id));
                                    })] }), (0, jsx_runtime_1.jsxs)("div", { className: "px-5 py-2.5 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-white/25", children: [(0, jsx_runtime_1.jsx)("span", { children: "\u21B5 open \u00B7 Esc close" }), (0, jsx_runtime_1.jsx)("span", { children: "\u2318K" })] })] })] }))] }));
};
exports.SiteHeader = SiteHeader;
