import React, { useState } from 'react';
import {
  Play,
  Pause,
  SkipForward,
  Volume2,
  VolumeX,
  Disc3,
  ChevronUp,
  ChevronDown,
  Radio,
} from 'lucide-react';
import { TrackInfo, PLAYLIST, audioEngine } from '../../utils/audioEngine';

export interface NowPlayingDockProps {
  currentTrack: TrackInfo;
  isPlayingMusic: boolean;
  onToggleMusic: () => void;
  onSelectTrack: (trackId: string) => void;
  onOpenSoundSection: () => void;
}

export const NowPlayingDock: React.FC<NowPlayingDockProps> = ({
  currentTrack,
  isPlayingMusic,
  onToggleMusic,
  onSelectTrack,
  onOpenSoundSection,
}) => {
  const [isMinimized, setIsMinimized] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const handleNextTrack = (e: React.MouseEvent) => {
    e.stopPropagation();
    const curIdx = PLAYLIST.findIndex((t) => t.id === currentTrack.id);
    const nextIdx = (curIdx + 1) % PLAYLIST.length;
    onSelectTrack(PLAYLIST[nextIdx].id);
  };

  const handleToggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    audioEngine.setVolume(nextMute ? 0 : 0.55);
  };

  return (
    <aside
      aria-label="Persistent Soundtrack Instrument"
      className="fixed bottom-3 right-3 sm:bottom-4 sm:right-4 z-40 max-w-[calc(100vw-24px)] sm:max-w-[320px] w-auto pressable"
      style={{ bottom: 'max(12px, env(safe-area-inset-bottom))' }}
    >
      {/* Minimized Compact Broadcast Pill */}
      {isMinimized ? (
        <button
          type="button"
          onClick={() => setIsMinimized(false)}
          className="flex items-center gap-2 px-3 py-2 rounded-full bg-[#171714] text-[#F0EBDD] border border-[#393832] shadow-xl hover:border-[#D9F044] pressable cursor-pointer group"
        >
          <Disc3
            size={14}
            className={`text-[#D9F044] shrink-0 ${
              isPlayingMusic ? 'animate-spin [animation-duration:2.5s]' : ''
            }`}
          />
          <span className="font-mono text-[10px] tracking-wider uppercase truncate max-w-[140px]">
            {isPlayingMusic ? currentTrack.title : 'RADIO: PAUSED'}
          </span>
          <ChevronUp size={12} className="text-[#BEB4A4] group-hover:text-white" />
        </button>
      ) : (
        /* Full Compact Broadcast Instrument */
        <div className="p-2.5 sm:p-3 bg-[#141413]/95 backdrop-blur-md border border-[#141413] text-[#F3EFE6] shadow-2xl space-y-2 w-full sm:w-[310px] dialog-enter">
          <div className="flex items-center justify-between gap-2.5">
            {/* Spinning Vinyl Platter Miniature */}
            <div
              onClick={onOpenSoundSection}
              className="w-10 h-10 rounded-full bg-[#0D0C0B] border border-white/20 flex items-center justify-center shrink-0 cursor-pointer shadow-md group relative"
              title="Open The Sound archive"
            >
              <Disc3
                size={18}
                className={`text-[#D9F044] transition-transform duration-200 group-hover:scale-110 ${
                  isPlayingMusic ? 'animate-spin [animation-duration:3s]' : ''
                }`}
              />
              <span
                className={`absolute top-0 right-0 w-2 h-2 rounded-full border border-[#171714] ${
                  isPlayingMusic ? 'bg-[#D9F044]' : 'bg-[#BEB4A4]'
                }`}
              />
            </div>

            {/* Track Metadata */}
            <div
              onClick={onOpenSoundSection}
              className="min-w-0 flex-1 cursor-pointer group"
            >
              <div className="text-[8px] font-mono tracking-widest text-[#BEB4A4] uppercase flex items-center gap-1.5">
                <Radio size={9} className={isPlayingMusic ? 'text-[#D9F044]' : 'text-[#BEB4A4]'} />
                <span>VOL. 02 // BROADCAST</span>
              </div>
              <div className="font-display text-sm font-bold truncate text-[#F0EBDD] group-hover:text-[#D9F044] transition-colors leading-tight">
                {currentTrack.title}
              </div>
              <div className="text-[9px] font-mono text-[#BEB4A4] truncate">
                {currentTrack.genre} · {currentTrack.tempoBpm} BPM
              </div>
            </div>

            {/* Micro Controls */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={onToggleMusic}
                className="w-7 h-7 rounded-full bg-[#F0EBDD] text-[#171714] hover:bg-[#D9F044] flex items-center justify-center transition-colors cursor-pointer"
                aria-label={isPlayingMusic ? 'Pause track' : 'Play track'}
              >
                {isPlayingMusic ? <Pause size={11} /> : <Play size={11} className="ml-0.5" />}
              </button>

              <button
                type="button"
                onClick={handleNextTrack}
                className="p-1 text-[#BEB4A4] hover:text-white transition-colors cursor-pointer"
                title="Next track"
              >
                <SkipForward size={12} />
              </button>

              <button
                type="button"
                onClick={handleToggleMute}
                className="p-1 text-[#BEB4A4] hover:text-white transition-colors cursor-pointer"
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? <VolumeX size={12} /> : <Volume2 size={12} />}
              </button>

              <button
                type="button"
                onClick={() => setIsMinimized(true)}
                className="p-1 text-[#BEB4A4] hover:text-white transition-colors cursor-pointer"
                title="Minimize player"
                aria-label="Minimize player"
              >
                <ChevronDown size={12} />
              </button>
            </div>
          </div>

          {/* Equalizer Waveform Lines when playing */}
          {isPlayingMusic && (
            <div className="flex items-end gap-0.5 h-1.5 px-0.5 border-t border-white/10 pt-1">
              {[...Array(16)].map((_, i) => (
                <div
                  key={i}
                  className="flex-1 bg-[#D9F044] rounded-t animate-pulse"
                  style={{
                    height: `${Math.max(25, (i * 29) % 100)}%`,
                    animationDuration: `${0.35 + (i % 4) * 0.12}s`,
                  }}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </aside>
  );
};
