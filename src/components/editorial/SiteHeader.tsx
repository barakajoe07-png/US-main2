import React, { useState, useEffect, useRef } from 'react';
import { LogIn, LogOut, Disc3, Sparkles, Search, X, Command } from 'lucide-react';
import { useFirebase } from '../FirebaseProvider';

export type EditorialSectionId =
  | 'index'
  | 'archive'
  | 'sound'
  | 'gazette'
  | 'letters'
  | 'atlas'
  | 'playground'
  | 'about';

export interface SiteHeaderProps {
  activeSection: EditorialSectionId;
  onSelectSection: (section: EditorialSectionId) => void;
  isPlayingMusic: boolean;
  onToggleMusic: () => void;
  currentTrackTitle?: string;
  onOpenEditorAI?: () => void;
}

const NAV_ITEMS: { id: EditorialSectionId; label: string; num: string; desc: string }[] = [
  { id: 'index',      label: 'Index',       num: '01', desc: 'The living grid — homepage' },
  { id: 'archive',    label: 'Archive',      num: '02', desc: 'Photo wheel, filmstrip & memories' },
  { id: 'sound',      label: 'The Sound',   num: '03', desc: 'Vinyl turntables & mood radio' },
  { id: 'gazette',    label: 'The Gazette', num: '04', desc: 'Fictional couple newspaper' },
  { id: 'letters',    label: 'The Letters', num: '05', desc: 'Sealed Open When envelopes' },
  { id: 'atlas',      label: 'The Atlas',   num: '06', desc: 'Places we went & bucket list' },
  { id: 'playground', label: 'Playground',  num: '07', desc: 'Mini-games & challenges' },
  { id: 'about',      label: 'About Us',    num: '08', desc: 'Our lore, stats & manifesto' },
];

export const SiteHeader: React.FC<SiteHeaderProps> = ({
  activeSection,
  onSelectSection,
  isPlayingMusic,
  onToggleMusic,
  currentTrackTitle = 'Bed Peace & Sweet Herbs',
  onOpenEditorAI,
}) => {
  const { user, signIn, signOut } = useFirebase();
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
  const cmdInputRef = useRef<HTMLInputElement>(null);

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

  const filteredNav = NAV_ITEMS.filter(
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
      <header className="sticky top-0 z-50 bg-[#F7F4EE]/92 backdrop-blur-md border-b border-[#E3D9D0]">
        {/* Top micro-bar: architectural coordinate info (desktop only) */}
        <div className="hidden lg:flex items-center justify-between px-6 py-1 border-b border-[#EAE1D8]/60 text-[10px] tracking-wider text-[#8A8078] font-mono">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 font-semibold text-[#1F1B18]">
              {/* Pulsing presence indicator */}
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          {/* Brand Masthead */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onSelectSection('index')}
              className="text-left group cursor-pointer"
            >
              <div className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#1F1B18] group-hover:text-[#7D3C46] transition-colors flex items-center gap-2">
                <span>MR. &amp; MRS. SLAPPY</span>
                <span className="text-[9px] font-mono font-normal uppercase tracking-widest px-1.5 py-0.5 rounded bg-[#D9F944] text-[#1F1B18] border border-[#C5E838]">
                  INDEX
                </span>
              </div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-[#8A8078] -mt-0.5">
                An Internet of Two People
              </div>
            </button>
          </div>

          {/* Primary Desktop Nav */}
          <nav
            aria-label="Primary navigation"
            className="hidden xl:flex items-center gap-5 text-xs font-medium text-[#6B615A]"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  className={`relative py-1 px-1.5 transition-all group flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                    isActive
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
                      className="absolute left-1.5 right-1.5 -bottom-1.5 h-[2px] bg-[#1F1B18]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Action Controls */}
          <div className="flex items-center gap-2.5 shrink-0">
            {/* Search / Command Palette button */}
            <button
              type="button"
              onClick={() => { setCmdOpen(true); setCmdQuery(''); }}
              aria-label="Open command palette (⌘K)"
              className="w-8 h-8 rounded-full border border-[#D8CEC4] bg-[#FAF7F2] hover:bg-white flex items-center justify-center transition-colors cursor-pointer text-[#6B615A] hover:text-[#1F1B18]"
              title="Search / Navigate (⌘K)"
            >
              <Search size={13} />
            </button>

            {/* AI Editor Button */}
            {onOpenEditorAI && (
              <button
                type="button"
                onClick={onOpenEditorAI}
                className="px-2.5 sm:px-3 py-1.5 text-xs font-mono font-medium rounded border border-[#E3D9D0] bg-[#FAF7F2] hover:bg-white text-[#1F1B18] flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
                title="Open The Editor AI assistant"
              >
                <Sparkles size={12} className="text-[#8C7FA6]" />
                <span className="hidden sm:inline">The Editor</span>
              </button>
            )}

            {/* Sound Control */}
            <button
              type="button"
              onClick={onToggleMusic}
              aria-label={isPlayingMusic ? 'Pause Music' : 'Play Music'}
              className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                isPlayingMusic
                  ? 'bg-[#1F1B18] text-[#FAF7F2] border-[#1F1B18]'
                  : 'bg-[#FAF7F2] text-[#1F1B18] border-[#D8CEC4] hover:border-[#1F1B18]'
              }`}
            >
              <Disc3 size={14} className={isPlayingMusic ? 'animate-spin' : ''} />
            </button>

            {/* User Sign In / Cloud Sync */}
            {user ? (
              <button
                type="button"
                onClick={() => void signOut()}
                title={`Signed in as ${user.displayName || user.email || 'Couple'} — click to sign out`}
                className="px-3 py-1.5 text-xs font-mono text-[#1F1B18] border border-[#D8CEC4] bg-[#FAF7F2] hover:bg-white rounded transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <span className="max-w-[70px] truncate">
                  {user.displayName?.split(' ')[0] || 'Synced'}
                </span>
                <LogOut size={12} className="text-[#7D3C46]" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void signIn()}
                title="Sign in with Google to sync memories & letters across devices"
                className="px-3 py-1.5 text-xs font-medium text-[#FAF7F2] bg-[#1F1B18] hover:bg-[#332D29] rounded transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer shadow-sm"
              >
                <LogIn size={12} />
                <span className="hidden sm:inline">Sync</span>
              </button>
            )}
          </div>
        </div>

        {/* Horizontal Scrollable Nav — Mobile / Tablet */}
        <nav
          aria-label="Mobile navigation"
          className="flex xl:hidden items-center gap-2 px-4 pb-2.5 overflow-x-auto text-xs font-medium text-[#6B615A] border-t border-[#EAE1D8]/70 pt-2 no-scrollbar"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={`px-3 py-1 rounded-full whitespace-nowrap shrink-0 transition-all cursor-pointer flex items-center gap-1.5 text-xs ${
                  isActive
                    ? 'bg-[#1F1B18] text-[#FAF7F2] font-semibold'
                    : 'bg-[#FAF7F2] text-[#5C534D] border border-[#E3D9D0] hover:text-[#1F1B18]'
                }`}
              >
                <span className="text-[10px] font-mono opacity-60">{item.num}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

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

          {/* Palette panel */}
          <div className="relative w-full max-w-lg glass-card-dark rounded-2xl shadow-2xl overflow-hidden animate-scale-in border border-white/10">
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
                    className={`w-full flex items-center gap-4 px-5 py-3 text-left transition-colors cursor-pointer group ${
                      isActive ? 'bg-white/10' : 'hover:bg-white/5'
                    }`}
                  >
                    <span className="text-[11px] font-mono text-white/30 w-6 shrink-0">
                      {item.num}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div
                        className={`text-sm font-semibold ${
                          isActive ? 'text-[#d9f46b]' : 'text-[#f1efe8] group-hover:text-white'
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
