import React from 'react';
import { Sparkles, Music2, Play, Pause, Heart, Terminal, LogIn, LogOut, Cloud } from 'lucide-react';
import { TrackInfo } from '../../utils/audioEngine';
import { useFirebase } from '../FirebaseProvider';

export interface TopNavHeaderProps {
  currentMode: string;
  currentTrack: TrackInfo;
  isPlayingMusic: boolean;
  onToggleMusic: () => void;
  activeStation: string;
  onExitStation: () => void;
  hoveredLabel: string | null;
}

export const TopNavHeader: React.FC<TopNavHeaderProps> = ({
  currentMode,
  currentTrack,
  isPlayingMusic,
  onToggleMusic,
  activeStation,
  onExitStation,
  hoveredLabel,
}) => {
  const { user, isSyncActive, signIn, signOut } = useFirebase();

  const modeLedClasses: Record<string, string> = {
    chill: 'cyber-led-cyan',
    turn_up: 'cyber-led-rose',
    late_night: 'cyber-led-amber',
    chaos: 'cyber-led-amber',
  };

  return (
    <header className="fixed top-3 left-3 right-3 z-30 flex items-center justify-between gap-1.5 sm:gap-2 pointer-events-none select-none">
      {/* Brand & Atmosphere HUD Card */}
      <div className="relative pointer-events-auto cyber-hud px-2.5 sm:px-3 py-1.5 sm:py-2 flex items-center gap-2 sm:gap-2.5 border-cyan-500/30 min-w-0 flex-1 sm:flex-initial overflow-hidden">
        <div className="cyber-corner-tl" />
        <div className="cyber-corner-br" />

        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-cyan-950/80 border border-cyan-400/50 flex items-center justify-center text-cyan-300 shadow-[0_0_12px_rgba(56,189,248,0.35)] shrink-0">
          <Sparkles size={15} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 min-w-0">
            <h1 className="text-[11px] sm:text-xs font-black tracking-widest text-white uppercase font-mono truncate">
              SLAPPY UNIVERSE <span className="text-cyan-400 font-normal opacity-85 hidden sm:inline">3D LOFT</span>
            </h1>

            <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 rounded bg-black/50 border border-slate-700/80 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-200 whitespace-nowrap shrink-0">
              <span className={`w-1.5 h-1.5 rounded-full ${modeLedClasses[currentMode] || 'cyber-led-cyan'}`} />
              <span>{currentMode.replace('_', ' ')}</span>
            </div>

            {isSyncActive && (
              <div className="hidden md:flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/30 text-[9px] font-mono font-bold text-emerald-300 whitespace-nowrap shrink-0">
                <Cloud size={10} />
                <span>CLOUD SYNC</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400 mt-0.5 min-w-0">
            <span className="text-slate-300 flex items-center gap-1 whitespace-nowrap truncate">
              <span className="truncate">Bed Peace Sanctuary</span>
              <Heart size={9} className="text-rose-400 fill-rose-400 inline shrink-0" />
            </span>

            {hoveredLabel ? (
              <span className="text-amber-300 font-bold tracking-wide hidden sm:flex items-center gap-1 truncate">
                <Terminal size={10} className="text-amber-400 shrink-0" />
                <span className="truncate">{hoveredLabel.toUpperCase()}</span>
              </span>
            ) : (
              <span className="hidden sm:inline text-slate-400 truncate">
                Point & click 3D stations or use controls below
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Right Side: Account Sign-In, Audio Switch & Station Return */}
      <div className="relative pointer-events-auto cyber-hud px-2 sm:px-3 py-1.5 flex items-center gap-1.5 sm:gap-2 border-cyan-500/30 shrink-0">
        <div className="cyber-corner-tl" />
        <div className="cyber-corner-br" />

        {activeStation !== 'overview' && (
          <button
            type="button"
            onClick={onExitStation}
            className="px-2 sm:px-2.5 py-1 rounded bg-slate-900/90 border border-slate-600 text-[10px] font-mono font-bold text-slate-200 hover:text-white hover:border-cyan-400 transition-all cursor-pointer flex items-center gap-1 whitespace-nowrap"
            title="Return to Loft Overview (Esc)"
          >
            <span className="text-cyan-400 font-black">[ESC]</span>
            <span className="hidden sm:inline">OVERVIEW</span>
          </button>
        )}

        {/* Audio Switch */}
        <div className="flex items-center gap-2 bg-black/50 px-1.5 sm:px-2 py-1 rounded-lg border border-slate-700/70">
          <div className="hidden sm:flex items-end gap-0.5 h-3.5 px-0.5" aria-hidden="true">
            <span className={`w-0.5 bg-cyan-400 rounded-full ${isPlayingMusic ? 'animate-eq-1' : 'h-1 opacity-30'}`} />
            <span className={`w-0.5 bg-amber-400 rounded-full ${isPlayingMusic ? 'animate-eq-2' : 'h-1 opacity-30'}`} />
            <span className={`w-0.5 bg-rose-400 rounded-full ${isPlayingMusic ? 'animate-eq-3' : 'h-1 opacity-30'}`} />
            <span className={`w-0.5 bg-cyan-300 rounded-full ${isPlayingMusic ? 'animate-eq-4' : 'h-1 opacity-30'}`} />
          </div>

          <button
            type="button"
            onClick={onToggleMusic}
            role="switch"
            aria-checked={isPlayingMusic}
            aria-label={isPlayingMusic ? 'Mute Music' : 'Start Music'}
            className="flex items-center gap-1.5 cursor-pointer group"
          >
            <div
              className={`w-9 h-5 p-0.5 rounded-full game-toggle-track flex items-center transition-colors ${
                isPlayingMusic ? 'border-amber-400/80 bg-amber-950/40' : 'border-slate-700 bg-slate-900'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full game-toggle-knob flex items-center justify-center transform transition-transform ${
                  isPlayingMusic ? 'translate-x-4 bg-amber-400 border-amber-200' : 'translate-x-0 bg-slate-600'
                }`}
              >
                {isPlayingMusic ? (
                  <Pause size={8} className="text-slate-950 fill-current" />
                ) : (
                  <Play size={8} className="text-white fill-current ml-0.5" />
                )}
              </div>
            </div>

            <div className="text-left hidden md:block whitespace-nowrap">
              <div className="flex items-center gap-1">
                <span className={`w-1.5 h-1.5 rounded-full ${isPlayingMusic ? 'cyber-led-green' : 'cyber-led-off'}`} />
                <span className="text-[9px] font-mono font-bold tracking-wider uppercase text-slate-300">
                  {isPlayingMusic ? 'AUDIO ON' : 'AUDIO OFF'}
                </span>
              </div>
            </div>
          </button>
        </div>

        {/* Track Title Readout */}
        <div className="text-left hidden lg:block max-w-[140px]">
          <div className="text-[11px] font-mono font-bold text-white truncate flex items-center gap-1">
            <Music2 size={11} className="text-cyan-400 shrink-0" />
            <span className="truncate">{currentTrack.title}</span>
          </div>
          <div className="text-[9px] font-mono text-slate-400 truncate">
            {currentTrack.tempoBpm} BPM · {currentTrack.genre}
          </div>
        </div>

        {/* Auth Button */}
        {user ? (
          <button
            type="button"
            onClick={() => void signOut()}
            data-testid="auth-signout-btn"
            className="px-2.5 py-1.5 rounded-lg bg-slate-900/90 border border-emerald-500/40 hover:border-rose-400 text-[10px] font-mono font-bold text-emerald-300 hover:text-rose-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
            title={`Signed in as ${user.email || user.displayName || 'Couple Account'} — click to sign out`}
          >
            <span className="max-w-[75px] truncate hidden sm:inline">
              {user.displayName?.split(' ')[0] || 'Synced'}
            </span>
            <LogOut size={12} />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void signIn()}
            data-testid="auth-signin-btn"
            className="px-2.5 py-1.5 rounded-lg bg-cyan-500/20 border border-cyan-400/50 hover:bg-cyan-400 hover:text-slate-950 text-[10px] font-mono font-bold text-cyan-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
            title="Sign in with Google to sync Poems, Polaroids, Atlas & Arcade High Scores"
          >
            <LogIn size={12} />
            <span className="hidden sm:inline">CLOUD SYNC</span>
          </button>
        )}
      </div>
    </header>
  );
};
