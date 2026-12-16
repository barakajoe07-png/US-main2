import React, { useState } from 'react';
import { Play, Pause, Volume2, VolumeX, Disc3 } from 'lucide-react';
import { PLAYLIST, TrackInfo, audioEngine } from '../../utils/audioEngine';
import { EDITORIAL_PHOTOS } from '../../utils/editorialMedia';

export interface MusicSectionProps {
  currentTrack: TrackInfo;
  isPlayingMusic: boolean;
  onToggleMusic: () => void;
  onSelectTrack: (trackId: string) => void;
}

export const MusicSection: React.FC<MusicSectionProps> = ({
  currentTrack,
  isPlayingMusic,
  onToggleMusic,
  onSelectTrack,
}) => {
  const [volume, setVolume] = useState<number>(() => Math.round(audioEngine.getVolume() * 100));
  const [isMuted, setIsMuted] = useState<boolean>(() => audioEngine.getIsMuted());

  const handleVolumeChange = (nextVal: number) => {
    setVolume(nextVal);
    audioEngine.setVolume(nextVal / 100);
    if (isMuted && nextVal > 0) {
      setIsMuted(false);
      audioEngine.setMute(false);
    }
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    audioEngine.setMute(nextMuted);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-10">
      {/* Header */}
      <div className="space-y-2.5">
        <div className="editorial-kicker">04 / Music</div>
        <h1 className="font-display text-3xl sm:text-5xl font-normal tracking-tight text-[#1F1B18]">
          Songs for slow mornings and late drives.
        </h1>
        <p className="text-sm sm:text-[15px] text-[#5C534D]">
          Side-by-side records brewed in-browser for evenings in the living room.
        </p>
      </div>

      {/* Vinyl Feature Card + Numbered Tracklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Framed Turntable & Player Deck */}
        <div className="lg:col-span-5 editorial-card p-5 space-y-5">
          <div className="aspect-[4/3] bg-[#E8DFD6] overflow-hidden">
            <img
              src={EDITORIAL_PHOTOS.vinylTurntable}
              alt="Warm walnut turntable beside poetry book and ceramic teacup"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 editorial-kicker text-[#7D3C46]">
              <Disc3 size={13} className={isPlayingMusic ? 'animate-spin' : ''} style={{ animationDuration: '4s' }} />
              <span>{isPlayingMusic ? 'Spinning Now' : 'Cued on Deck'}</span>
            </div>
            <h2 className="font-display text-2xl text-[#1F1B18]">{currentTrack.title}</h2>
            <p className="text-xs text-[#5C534D] leading-relaxed">{currentTrack.description}</p>
            <div className="text-xs text-[#8A8078] pt-1">
              {currentTrack.genre} · {currentTrack.tempoBpm} BPM
            </div>
          </div>

          <div className="pt-4 border-t border-[#EAE1D8] flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={onToggleMusic}
              data-testid="music-play-btn"
              className="px-5 py-2.5 bg-[#26201C] hover:bg-[#3A312B] text-[#FAF7F2] text-xs font-medium rounded flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors"
            >
              {isPlayingMusic ? <Pause size={14} /> : <Play size={14} />}
              <span>{isPlayingMusic ? 'Pause Record' : 'Spin Record'}</span>
            </button>

            <div className="flex items-center gap-2.5 flex-1 max-w-[180px]">
              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={isMuted ? 'Unmute playback' : 'Mute playback'}
                className="text-[#5C534D] hover:text-[#1F1B18] cursor-pointer"
              >
                {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={isMuted ? 0 : volume}
                aria-label="Music volume"
                onChange={(e) => handleVolumeChange(Number(e.target.value))}
                className="w-full accent-[#7D3C46] cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Right: Editorial Tracklist */}
        <div className="lg:col-span-7 editorial-card divide-y divide-[#EAE1D8]">
          <div className="px-6 py-4 flex items-center justify-between">
            <span className="editorial-kicker">Side A · Shared Vinyl Selection</span>
            <span className="font-mono text-xs text-[#8A8078]">{PLAYLIST.length} Tracks</span>
          </div>

          {PLAYLIST.map((track, idx) => {
            const isSelected = track.id === currentTrack.id;
            const num = String(idx + 1).padStart(2, '0');
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => onSelectTrack(track.id)}
                className={`w-full px-6 py-5 text-left flex items-start justify-between gap-4 transition-colors cursor-pointer ${
                  isSelected ? 'bg-[#F5EFEA]' : 'hover:bg-[#FAF7F2]'
                }`}
              >
                <div className="flex items-start gap-4 min-w-0">
                  <span
                    className={`font-mono text-xs pt-1 shrink-0 ${
                      isSelected ? 'text-[#7D3C46] font-semibold' : 'text-[#8A8078]'
                    }`}
                  >
                    {num}
                  </span>
                  <div className="space-y-1 min-w-0">
                    <div className="font-display text-lg text-[#1F1B18] leading-snug">
                      {track.title}
                    </div>
                    <p className="text-xs text-[#5C534D] leading-relaxed">{track.description}</p>
                    <div className="text-[11px] text-[#8A8078]">
                      {track.genre} · {track.tempoBpm} BPM
                    </div>
                  </div>
                </div>

                <div
                  className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 mt-1 ${
                    isSelected && isPlayingMusic
                      ? 'bg-[#7D3C46] border-[#7D3C46] text-white'
                      : 'bg-white border-[#DDD2C7] text-[#1F1B18]'
                  }`}
                >
                  {isSelected && isPlayingMusic ? <Pause size={13} /> : <Play size={13} className="ml-0.5" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
