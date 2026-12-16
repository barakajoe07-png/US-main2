import React, { useState } from 'react';
import {
  X,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Disc3,
  Moon,
  Flame,
  Coffee,
  Zap,
} from 'lucide-react';
import { PLAYLIST, TrackInfo, audioEngine } from '../../utils/audioEngine';

export interface MusicModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentMode: 'chill' | 'turn_up' | 'late_night' | 'chaos';
  onSetLoftMode: (mode: 'chill' | 'turn_up' | 'late_night' | 'chaos') => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  activeTrackId: string;
  onSelectTrack: (trackId: string) => void;
}

export const MusicModal: React.FC<MusicModalProps> = ({
  isOpen,
  onClose,
  currentMode,
  onSetLoftMode,
  isPlaying,
  onTogglePlay,
  activeTrackId,
  onSelectTrack,
}) => {
  const [volume, setVolume] = useState(audioEngine.getVolume());
  const [isMuted, setIsMuted] = useState(audioEngine.getIsMuted());

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    audioEngine.setVolume(val);
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    audioEngine.setMute(nextMuted);
  };

  const currentTrack: TrackInfo =
    PLAYLIST.find((t) => t.id === activeTrackId) || PLAYLIST[0];

  const modes = [
    {
      id: 'chill',
      label: 'Chill Mode',
      desc: 'Soft cobalt blue and warm amber tones, smooth lo-fi beats, relaxed hangout vibe.',
      icon: Coffee,
      btnClass: 'clay-btn-blue',
      activeStyle: 'ring-2 ring-blue-300 ring-offset-2 ring-offset-slate-900',
    },
    {
      id: 'turn_up',
      label: 'Turn-Up Mode',
      desc: 'Nightclub rave lasers, ruby red strobe pulses, reactive pulsing speakers.',
      icon: Flame,
      btnClass: 'clay-btn-red',
      activeStyle: 'ring-2 ring-rose-300 ring-offset-2 ring-offset-slate-900',
    },
    {
      id: 'late_night',
      label: 'Late-Night Mode',
      desc: 'Deep nighttime sapphire tones, starry city view, quiet and intimate atmosphere.',
      icon: Moon,
      btnClass: 'clay-btn-neutral',
      activeStyle: 'ring-2 ring-indigo-400 ring-offset-2 ring-offset-slate-900',
    },
    {
      id: 'chaos',
      label: 'Chaos Mode',
      desc: 'Shifting chromatic colors, zero-gravity floating furniture, quantum glitch grooves.',
      icon: Zap,
      btnClass: 'clay-btn-yellow',
      activeStyle: 'ring-2 ring-amber-300 ring-offset-2 ring-offset-slate-900',
    },
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 clay-backdrop">
      <div className="relative w-full max-w-xl clay-surface-elevated overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/60 bg-slate-900/40">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 clay-btn-yellow flex items-center justify-center text-slate-950 shrink-0">
              <Disc3 size={24} className={isPlaying ? 'animate-spin' : ''} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="type-heading">DJ Booth & Atmosphere</h2>
                <span className="text-slate-500" aria-hidden="true">·</span>
                <span className="type-kicker text-amber-400">Audio Synthesis</span>
              </div>
              <p className="type-meta text-slate-400">Procedural Synth · Reactive Loft Lighting · Spatial Sound</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 clay-btn-neutral text-slate-400 hover:text-white cursor-pointer"
          >
            <X size={17} />
          </button>
        </div>

        <div className="p-6 space-y-5 overflow-y-auto">
          {/* Active Player Card in Tactile Clay */}
          <div className="clay-surface p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 w-full sm:w-auto">
              <button
                onClick={onTogglePlay}
                className="w-13 h-13 rounded-2xl clay-btn-yellow flex items-center justify-center cursor-pointer shrink-0"
                aria-label={isPlaying ? 'Pause music' : 'Play music'}
              >
                {isPlaying ? <Pause size={22} className="fill-current" /> : <Play size={22} className="fill-current ml-0.5" />}
              </button>
              <div>
                <span className="type-kicker text-amber-400">
                  {isPlaying ? 'Now Playing' : 'Paused'}
                </span>
                <h3 className="type-title text-white">{currentTrack.title}</h3>
                <p className="type-meta text-slate-400">
                  {currentTrack.genre} <span className="text-slate-600">·</span> {currentTrack.tempoBpm} BPM
                </p>
              </div>
            </div>

            {/* Volume Control */}
            <div className="flex items-center gap-2.5 w-full sm:w-44 clay-well p-2">
              <button
                onClick={handleToggleMute}
                className="text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-full accent-amber-400 cursor-pointer"
                aria-label="Volume slider"
              />
            </div>
          </div>

          {/* Track Selection List */}
          <div>
            <h3 className="type-kicker text-slate-400 mb-2.5">
              Loft Soundtracks
            </h3>
            <div className="space-y-2.5">
              {PLAYLIST.map((track) => {
                const isCurrent = track.id === activeTrackId;
                return (
                  <div
                    key={track.id}
                    onClick={() => onSelectTrack(track.id)}
                    className={`p-3.5 rounded-2xl flex items-center justify-between transition-all cursor-pointer ${
                      isCurrent
                        ? 'clay-surface border-blue-500/60 ring-1 ring-blue-500/50'
                        : 'clay-well hover:bg-slate-900/60'
                    }`}
                  >
                    <div>
                      <div className="type-title text-white flex items-center gap-2">
                        <span>{track.title}</span>
                        {isCurrent && isPlaying && (
                          <span className="text-[10px] px-2 py-0.5 rounded-md clay-btn-blue text-white font-mono">
                            Playing
                          </span>
                        )}
                      </div>
                      <p className="type-body text-slate-400 mt-0.5 leading-relaxed">
                        {track.description}
                      </p>
                    </div>
                    <span className="text-xs font-mono font-bold text-amber-400 shrink-0 ml-3">
                      {track.tempoBpm} BPM
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Prime Color Lighting Presets */}
          <div>
            <h3 className="type-kicker text-slate-400 mb-2.5">
              Atmosphere Lighting Presets
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {modes.map((mode) => {
                const Icon = mode.icon;
                const isActive = currentMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    onClick={() => onSetLoftMode(mode.id as any)}
                    className={`p-4 text-left cursor-pointer transition-all ${mode.btnClass} ${
                      isActive ? mode.activeStyle : 'opacity-85 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      <Icon size={17} />
                      <span className="type-title text-current">{mode.label}</span>
                    </div>
                    <p className="text-[11px] leading-relaxed opacity-90">{mode.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
