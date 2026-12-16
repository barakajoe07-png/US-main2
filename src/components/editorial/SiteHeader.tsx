import React, { useState, useEffect, useRef } from 'react';
import { LogIn, LogOut, Disc3, Sparkles, Search, X, Command, MessageCircle, Check, Menu, Crown, ShieldCheck } from 'lucide-react';
import { useFirebase } from '../FirebaseProvider';
import { useUserIdentity } from '../../context/UserIdentityContext';
import { CustomEditorialSectionClient } from './CustomSectionView';

export type EditorialSectionId =
  | 'index'
  | 'archive'
  | 'sound'
  | 'gazette'
  | 'letters'
  | 'atlas'
  | 'playground'
  | 'about'
  | 'admin'
  | `custom_${string}`;

export interface SiteHeaderProps {
  activeSection: EditorialSectionId;
  onSelectSection: (section: EditorialSectionId) => void;
  isPlayingMusic: boolean;
  onToggleMusic: () => void;
  currentTrackTitle?: string;
  onOpenEditorAI?: () => void;
  onOpenComm?: () => void;
  customSections?: CustomEditorialSectionClient[];
}

const NAV_ITEMS: { id: EditorialSectionId; label: string; num: string; desc: string }[] = [
  { id: 'index', label: 'Index', num: '01', desc: 'The living grid — magazine front page' },
  { id: 'sound', label: 'The Sound', num: '02', desc: 'Curated vinyl record room & mood channels' },
  { id: 'gazette', label: 'The Gazette', num: '03', desc: 'Fictional couple newspaper & living lore' },
  { id: 'letters', label: 'The Letters', num: '04', desc: 'Sealed correspondence & time capsules' },
  { id: 'atlas', label: 'The Atlas', num: '05', desc: 'Travel journal & spots we owe each other' },
  { id: 'playground', label: 'Playground', num: '06', desc: 'Intimate arcade & two-player challenges' },
  { id: 'about', label: 'About Us', num: '07', desc: 'Glossary, constitution & couple manifesto' },
  { id: 'archive', label: 'The Archive', num: '08', desc: 'Photographic film box, wheel & contact sheets' },
];

export const SiteHeader: React.FC<SiteHeaderProps> = ({
  activeSection,
  onSelectSection,
  isPlayingMusic,
  onToggleMusic,
  currentTrackTitle = 'Bed Peace & Sweet Herbs',
  onOpenEditorAI,
  onOpenComm,
  customSections = [],
}) => {
  const { user, signIn, signOut } = useFirebase();
  const { identity, switchIdentity, authUser, isAdmin, logoutSession } = useUserIdentity();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
  const cmdInputRef = useRef<HTMLInputElement>(null);

  const dynamicNavItems: { id: EditorialSectionId; label: string; num: string; desc: string }[] = [
    ...NAV_ITEMS,
    ...(isAdmin
      ? [{ id: 'admin' as EditorialSectionId, label: 'Admin', num: '09', desc: 'Kimi AI, chat lock, accounts & studio' }]
      : []),
    ...customSections.map((cs) => ({
      id: cs.id as EditorialSectionId,
      label: cs.title,
      num: cs.num,
      desc: cs.subtitle,
    })),
  ];

  // Body scroll lock & Escape handler for Mobile SLAPPY INDEX drawer
  useEffect(() => {
    if (!mobileDrawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileDrawerOpen]);

  const activeNavMeta = dynamicNavItems.find((n) => n.id === activeSection) || dynamicNavItems[0];

  // ⌘K / Ctrl+K to toggle command palette
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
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
  useEffect(() => {
    if (cmdOpen) {
      const t = setTimeout(() => cmdInputRef.current?.focus(), 60);
      return () => clearTimeout(t);
    }
  }, [cmdOpen]);

  const filteredNav = dynamicNavItems.filter(
    (n) =>
      !cmdQuery ||
      n.label.toLowerCase().includes(cmdQuery.toLowerCase()) ||
      n.desc.toLowerCase().includes(cmdQuery.toLowerCase())
  );

  const handleNavSelect = (id: EditorialSectionId) => {
    onSelectSection(id);
    setCmdOpen(false);
    setCmdQuery('');
  };

  return (
    <>
      <header className="sticky top-0 z-50 bg-[#F0EBDD]/95 backdrop-blur-md border-b border-[#BEB4A4]/50">
        {/* Top micro-bar: architectural publication masthead line (desktop only) */}
        <div className="hidden lg:flex items-center justify-between px-6 py-1 border-b border-[#BEB4A4]/30 text-[10px] tracking-wider text-[#77766f] font-mono">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 font-semibold text-[#171714]">
              <span className="inline-flex rounded-full h-2 w-2 bg-emerald-600" />
              SLAPPY&apos;S INDEX®
            </span>
            <span>// VOL. 001 · ALWAYS OPEN</span>
            <span className="hidden xl:inline">// LAT 34.05°N · LON 118.24°W</span>
          </div>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={onToggleMusic}
              className="flex items-center gap-1.5 hover:text-[#1F1B18] transition-colors cursor-pointer"
            >
              <Disc3 size={11} className={isPlayingMusic ? 'animate-spin text-[#7D3C46]' : ''} />
              <span className="truncate max-w-[180px]">
                {isPlayingMusic ? `PLAYING: ${currentTrackTitle}` : 'RADIO: PAUSED'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => { setCmdOpen(true); setCmdQuery(''); }}
              className="flex items-center gap-1 hover:text-[#1F1B18] transition-colors cursor-pointer"
            >
              <Command size={10} />
              <span>K</span>
            </button>
            <span>99% UNSERIOUS</span>
          </div>
        </div>

        {/* Main navigation row */}
        <div
          className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-3"
          style={{ paddingTop: 'max(10px, env(safe-area-inset-top))' }}
        >
          {/* Brand Masthead */}
          <div className="flex items-center gap-2 min-w-0 flex-1 xl:flex-none">
            <button
              type="button"
              onClick={() => onSelectSection('index')}
              className="text-left group cursor-pointer min-w-0 max-w-full active:scale-[0.99] transition-transform"
            >
              <div className="font-display text-sm sm:text-lg xl:text-xl font-bold tracking-tight text-[#171714] group-hover:text-[#8E3542] transition-colors flex items-center gap-1.5 whitespace-nowrap truncate">
                <span className="truncate">MR. &amp; MRS. SLAPPY</span>
                <span className="hidden sm:inline text-[9px] font-mono font-normal uppercase tracking-widest px-1.5 py-0.5 bg-[#D9F044] text-[#171714] border border-[#171714] shrink-0">
                  {activeNavMeta.num}
                </span>
              </div>
              <div className="text-[8px] sm:text-[10px] font-mono uppercase tracking-widest text-[#77766f] -mt-0.5 truncate">
                An Internet of Two People
              </div>
            </button>
          </div>

          {/* Primary Desktop Nav */}
          <nav
            aria-label="Primary navigation"
            className="hidden xl:flex items-center gap-1.5 2xl:gap-3 text-xs font-medium text-[#6B615A]"
          >
            {dynamicNavItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  className={`relative py-1 px-1 pressable group flex items-center gap-1 whitespace-nowrap cursor-pointer ${isActive
                    ? 'text-[#1F1B18] font-bold'
                    : 'text-[#6B615A] hover:text-[#1F1B18]'
                    }`}
                >
                  <span className="text-[9px] font-mono text-[#8A8078] group-hover:text-[#7D3C46]">
                    {item.num}
                  </span>
                  <span>{item.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-1 right-1 -bottom-1.5 h-[2px] bg-[#1F1B18]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Action Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Couple Chat & Call Direct Line */}
            {onOpenComm && (
              <button
                type="button"
                onClick={onOpenComm}
                className="min-h-[38px] min-w-[40px] px-2.5 py-1.5 text-[11px] font-mono font-bold bg-[#171714] text-[#D9F044] hover:bg-[#D9F044] hover:text-[#171714] pressable border border-[#171714] flex items-center justify-center gap-1.5 cursor-pointer group"
                aria-label="Open Chat & Call"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#D9F044] group-hover:bg-[#171714]" />
                <MessageCircle size={13} />
                <span className="hidden 2xl:inline">CHAT &amp; CALL</span>
              </button>
            )}

            {/* Search / Command Palette button (Desktop/Tablet) */}
            <button
              type="button"
              onClick={() => { setCmdOpen(true); setCmdQuery(''); }}
              aria-label="Open command palette (⌘K)"
              className="hidden sm:flex w-8 h-8 border border-[#171714]/30 bg-[#FAF7F2] hover:bg-white items-center justify-center pressable cursor-pointer text-[#6B615A] hover:text-[#1F1B18]"
            >
              <Search size={13} />
            </button>

            {/* AI Editor Button (Desktop/Tablet) */}
            {onOpenEditorAI && (
              <button
                type="button"
                onClick={onOpenEditorAI}
                className="hidden md:flex px-2.5 py-1.5 text-xs font-mono font-medium border border-[#171714]/30 bg-[#FAF7F2] hover:bg-white text-[#1F1B18] items-center gap-1.5 pressable cursor-pointer"
              >
                <Sparkles size={12} className="text-[#8E3542]" />
                <span>Editor</span>
              </button>
            )}

            {/* Sound Control (Desktop) */}
            <button
              type="button"
              onClick={onToggleMusic}
              aria-label={isPlayingMusic ? 'Pause Music' : 'Play Music'}
              className={`hidden sm:flex w-8 h-8 border items-center justify-center pressable cursor-pointer ${isPlayingMusic
                ? 'bg-[#1F1B18] text-[#FAF7F2] border-[#1F1B18]'
                : 'bg-[#FAF7F2] text-[#1F1B18] border-[#171714]/30 hover:border-[#1F1B18]'
                }`}
            >
              <Disc3 size={14} className={isPlayingMusic ? 'animate-spin' : ''} />
            </button>

            {/* Recognized Device Identity Badge & Profile Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                aria-expanded={showProfileMenu}
                aria-label={`Switch identity (${identity})`}
                className={`min-h-[38px] min-w-[38px] px-2.5 py-1.5 text-[11px] font-mono font-bold border pressable flex items-center justify-center gap-1.5 cursor-pointer ${identity === 'Mr. Slappy'
                  ? 'bg-[#171714] text-[#D9F044] border-[#171714]'
                  : 'bg-[#8E3542] text-white border-[#8E3542]'
                  }`}
              >
                {identity === 'Mr. Slappy' ? <Crown size={13} /> : <Sparkles size={13} />}
                <span className="hidden 2xl:inline">{identity}</span>
              </button>

              {/* Profile Switch Popover (origin-top-right edge-anchored) */}
              {showProfileMenu && (
                <div className="absolute right-0 top-11 z-50 p-3.5 bg-[#FAF7F2] text-[#171714] border border-[#171714] shadow-[0_18px_40px_-10px_rgba(20,20,19,0.35)] w-64 space-y-2.5 dialog-enter origin-top-right">
                  <div className="text-[10px] font-mono tracking-widest text-[#77766f] uppercase font-bold border-b border-[#BEB4A4]/60 pb-1.5 flex items-center justify-between">
                    <span>DEVICE IDENTITY</span>
                    <span className="text-emerald-700 font-bold">ACTIVE</span>
                  </div>

                  <div className="text-xs text-[#393832]">
                    Signed in as <strong className="font-bold text-[#171714]">{identity}</strong>.
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        switchIdentity('Mr. Slappy');
                        setShowProfileMenu(false);
                      }}
                      className={`w-full text-left p-2.5 border text-xs font-mono flex items-center justify-between pressable cursor-pointer ${identity === 'Mr. Slappy'
                        ? 'bg-[#171714] text-[#D9F044] border-[#171714] font-bold'
                        : 'bg-white border-[#171714]/15 hover:border-[#171714] text-[#171714]'
                        }`}
                    >
                      <span className="flex items-center gap-2">
                        <Crown size={13} />
                        <span>Mr. Slappy</span>
                      </span>
                      {identity === 'Mr. Slappy' && <Check size={13} />}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        switchIdentity('Mrs. Slappy');
                        setShowProfileMenu(false);
                      }}
                      className={`w-full text-left p-2.5 border text-xs font-mono flex items-center justify-between pressable cursor-pointer ${identity === 'Mrs. Slappy'
                        ? 'bg-[#8E3542] text-white border-[#8E3542] font-bold'
                        : 'bg-white border-[#171714]/15 hover:border-[#171714] text-[#171714]'
                        }`}
                    >
                      <span className="flex items-center gap-2">
                        <Sparkles size={13} />
                        <span>Mrs. Slappy</span>
                      </span>
                      {identity === 'Mrs. Slappy' && <Check size={13} />}
                    </button>
                  </div>

                  {authUser && (
                    <div className="pt-2 border-t border-[#BEB4A4]/40 space-y-2">
                      <div className="text-[10px] font-mono text-[#77766f] truncate">
                        Account: @{authUser.username}
                      </div>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => {
                            onSelectSection('admin');
                            setShowProfileMenu(false);
                          }}
                          className="w-full p-2 border border-[#141413] bg-[#D9F044] text-[#141413] font-mono text-[11px] font-bold flex items-center justify-center gap-1.5"
                        >
                          <ShieldCheck size={13} /> OPEN 09 ADMIN
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setShowProfileMenu(false);
                          void logoutSession();
                        }}
                        className="w-full p-2 border border-[#B52D28]/40 text-[#B52D28] hover:bg-[#B52D28] hover:text-white font-mono text-[11px] font-bold flex items-center justify-center gap-1.5"
                      >
                        <LogOut size={12} /> SIGN OUT
                      </button>
                    </div>
                  )}

                  {user && (
                    <div className="pt-2 border-t border-[#BEB4A4]/40 text-[9px] font-mono text-[#77766f] truncate">
                      Google sync: {user.displayName || user.email}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* User Sign In / Cloud Sync (Desktop/Tablet) */}
            {user ? (
              <button
                type="button"
                onClick={() => void signOut()}
                className="hidden md:flex px-2.5 py-1.5 text-xs font-mono text-[#171714] border border-[#171714]/30 bg-[#FAF7F2] hover:bg-white transition-colors items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <span className="max-w-[60px] truncate">
                  {user.displayName?.split(' ')[0] || 'Synced'}
                </span>
                <LogOut size={12} className="text-[#8E3542]" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void signIn()}
                className="hidden md:flex px-2.5 py-1.5 text-xs font-mono font-medium text-[#F3EFE6] bg-[#171714] hover:bg-[#33312B] transition-colors items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <LogIn size={12} />
                <span>Sync</span>
              </button>
            )}

            {/* Mobile/Tablet SLAPPY INDEX Drawer Trigger */}
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="xl:hidden min-h-[38px] px-3 py-1.5 text-[10px] font-mono font-bold bg-[#171714] text-[#D9F044] hover:bg-[#D9F044] hover:text-[#171714] border border-[#171714] flex items-center justify-center gap-1.5 cursor-pointer shrink-0 pressable"
              aria-label="Open SLAPPY INDEX navigation"
            >
              <span>INDEX</span>
              <Menu size={13} />
            </button>
          </div>
        </div>
      </header>

      {/* =========================================================================
          MOBILE FOLD-OUT EDITORIAL TABLE OF CONTENTS DRAWER (TORN PAPER OVERLAY)
          ========================================================================= */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-[220] bg-[#111110]/92 backdrop-blur-md flex flex-col justify-center items-center p-4 sm:p-8 overflow-y-auto animate-in fade-in"
          style={{ paddingBottom: 'max(24px, env(safe-area-inset-bottom))' }}
          role="dialog"
          aria-modal="true"
          aria-label="SLAPPY INDEX navigation drawer"
          onClick={() => setMobileDrawerOpen(false)}
        >
          {/* Floating Top Close Control */}
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(false)}
            className="fixed top-4 right-4 z-30 p-2.5 border border-white/30 bg-[#141413] text-[#F3EFE6] hover:bg-white hover:text-[#141413] cursor-pointer min-w-[44px] min-h-[44px] flex items-center justify-center"
            aria-label="Close index drawer"
          >
            <X size={20} />
          </button>

          {/* Torn Paper Editorial Sheet (Drawer entrance via @starting-style) */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md torn-paper-sheet bg-[#EFE9DA] text-[#141413] px-6 sm:px-8 py-9 shadow-[0_30px_80px_rgba(0,0,0,0.85)] space-y-5 relative my-auto drawer-enter"
          >
            <div className="space-y-1 border-b border-[#141413]/30 pb-3">
              {/* Hand-Drawn Red Grease-Pencil Crown */}
              <svg width="36" height="24" viewBox="0 0 36 24" className="text-[#B52D28] -rotate-6 mb-1">
                <path
                  d="M4,20 L2,6 L11,14 L18,3 L25,14 L34,6 L32,20 Z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
              </svg>
              <div className="font-display text-3xl sm:text-4xl font-black tracking-tight flex items-baseline gap-2">
                <span>SLAPPY</span>
                <span className="italic text-[#A84735] font-normal">INDEX</span>
              </div>
            </div>

            <div className="divide-y divide-[#141413]/20 max-h-[52vh] overflow-y-auto">
              {dynamicNavItems.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectSection(item.id);
                      setMobileDrawerOpen(false);
                    }}
                    className="w-full py-2.5 flex items-center justify-between text-left group cursor-pointer active:bg-[#E2DAC7]"
                  >
                    <div className="flex items-baseline gap-3">
                      <span
                        className={`font-mono text-sm font-bold w-6 shrink-0 ${isActive ? 'text-[#A84735]' : 'text-[#827C70]'
                          }`}
                      >
                        {item.num}
                      </span>
                      <span
                        className={`font-display text-xl font-bold ${isActive ? 'text-[#A84735] underline' : 'text-[#141413]'
                          }`}
                      >
                        {item.label}
                      </span>
                    </div>
                    <span className="font-mono text-sm text-[#827C70] group-hover:text-[#141413]">&rsaquo;</span>
                  </button>
                );
              })}
            </div>

            {/* Utility Controls */}
            <div className="pt-3 border-t border-[#141413]/20 grid grid-cols-2 gap-2 text-[11px] font-mono">
              {onOpenEditorAI && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileDrawerOpen(false);
                    onOpenEditorAI();
                  }}
                  className="p-2.5 border border-[#141413] bg-white text-[#141413] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Sparkles size={12} className="text-[#A84735]" />
                  <span>EDITOR AI</span>
                </button>
              )}
              <button
                type="button"
                onClick={onToggleMusic}
                className="p-2.5 border border-[#141413] bg-[#141413] text-[#D9F044] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Disc3 size={12} className={isPlayingMusic ? 'animate-spin' : ''} />
                <span>{isPlayingMusic ? 'PAUSE' : 'PLAY'}</span>
              </button>
              {authUser && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileDrawerOpen(false);
                    void logoutSession();
                  }}
                  className="col-span-2 p-2 border border-[#B52D28]/40 text-[#B52D28] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <LogOut size={12} />
                  <span>SIGN OUT (@{authUser.username})</span>
                </button>
              )}
            </div>

            <div className="pt-2 text-center font-handwriting text-2xl text-[#B52D28] font-bold -rotate-2">
              Xoxo ♥
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          COMMAND PALETTE MODAL (⌘K)
          ========================================================================= */}
      {cmdOpen && (
        <div
          className="fixed inset-0 z-[200] flex items-start justify-center pt-[12vh] px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation command palette"
        >
          {/* Blurred backdrop */}
          <div
            className="absolute inset-0 bg-[#20201e]/45 backdrop-blur-sm"
            onClick={() => setCmdOpen(false)}
          />

          {/* Palette panel (⌘K — instant toggle per design-engineering standard: 100+/day action gets zero slow zoom) */}
          <div className="relative w-full max-w-lg bg-[#141413] text-[#F3EFE6] border border-[#F3EFE6]/25 shadow-2xl overflow-hidden">
            {/* Search bar */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-white/10">
              <Search size={16} className="text-white/40 shrink-0" />
              <input
                ref={cmdInputRef}
                type="text"
                placeholder="Navigate to…"
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                className="flex-1 bg-transparent text-[#f1efe8] placeholder-white/30 text-sm font-mono focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setCmdOpen(false)}
                className="text-white/40 hover:text-white/80 transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Nav items list */}
            <div className="py-2 max-h-[380px] overflow-y-auto">
              {filteredNav.length === 0 && (
                <div className="px-5 py-4 text-sm text-white/30 font-mono">
                  No results for &ldquo;{cmdQuery}&rdquo;
                </div>
              )}
              {filteredNav.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavSelect(item.id)}
                    className={`w-full flex items-center gap-4 px-5 py-3 text-left transition-colors cursor-pointer group ${isActive ? 'bg-white/10' : 'hover:bg-white/5'
                      }`}
                  >
                    <span className="text-[11px] font-mono text-white/30 w-6 shrink-0">
                      {item.num}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div
                        className={`text-sm font-semibold ${isActive ? 'text-[#d9f46b]' : 'text-[#f1efe8] group-hover:text-white'
                          }`}
                      >
                        {item.label}
                      </div>
                      <div className="text-[11px] font-mono text-white/35 truncate mt-0.5">
                        {item.desc}
                      </div>
                    </div>
                    {isActive && (
                      <span className="text-[9px] font-mono text-[#d9f46b] border border-[#d9f46b]/30 px-1.5 py-0.5 rounded shrink-0">
                        CURRENT
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Footer hint row */}
            <div className="px-5 py-2.5 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-white/25">
              <span>↵ open · Esc close</span>
              <span>⌘K</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
