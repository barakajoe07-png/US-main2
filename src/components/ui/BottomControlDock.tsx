import React from 'react';
import {
  Compass,
  MessageCircle,
  Music,
  Camera,
  Gamepad2,
  Sparkles,
  Zap,
  ChevronDown,
  ChevronUp,
  Volume2,
  VolumeX,
} from 'lucide-react';

export interface BottomControlDockProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  activeCameraPreset: string;
  onSelectCameraPreset: (preset: string) => void;
  currentMode: 'chill' | 'turn_up' | 'late_night' | 'chaos';
  onSetMode: (mode: 'chill' | 'turn_up' | 'late_night' | 'chaos') => void;
  isPlayingMusic: boolean;
  onToggleMusic: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenModal: (modal: 'pet' | 'music' | 'memory' | 'games' | 'secret') => void;
  onTriggerChaos: () => void;
}

export const BottomControlDock: React.FC<BottomControlDockProps> = ({
  isCollapsed,
  onToggleCollapse,
  activeCameraPreset,
  onSelectCameraPreset,
  isPlayingMusic,
  onToggleMusic,
  isMuted,
  onToggleMute,
  onOpenModal,
  onTriggerChaos,
}) => {
  const cameraPresets = [
    { id: 'overview', label: 'Overview' },
    { id: 'lounge', label: 'Lounge' },
    { id: 'dj_booth', label: 'DJ Booth' },
    { id: 'gaming', label: 'Arcade' },
    { id: 'balcony', label: 'Balcony' },
    { id: 'pet_bed', label: 'Pet Corner' },
  ];

  return (
    <nav
      aria-label="Loft Navigation and Controls"
      className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-30 w-auto max-w-[min(960px,94vw)] transition-all duration-300 ${
        isCollapsed ? 'translate-y-[calc(100%-34px)]' : 'translate-y-0'
      }`}
    >
      {/* Tactile Clay Collapse Toggle */}
      <div className="flex justify-center mb-1">
        <button
          onClick={onToggleCollapse}
          className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-slate-200 clay-btn-neutral rounded-t-xl cursor-pointer"
          aria-label={isCollapsed ? 'Show bottom dock' : 'Hide bottom dock'}
        >
          {isCollapsed ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          <span>{isCollapsed ? 'Show Controls (H)' : 'Cinema Mode (H)'}</span>
        </button>
      </div>

      {/* Main Claymorphic Dock */}
      <div className="clay-surface px-4 py-3 text-white flex flex-col md:flex-row items-center gap-3">
        {/* Navigation Views Selector */}
        <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1 md:pb-0 scrollbar-none border-b md:border-b-0 md:border-r border-slate-700/60 pr-0 md:pr-3">
          <div className="flex items-center gap-1 text-slate-400 text-xs font-bold px-1.5 uppercase tracking-wider">
            <Compass size={14} className="text-blue-400" />
            <span className="hidden sm:inline">Views</span>
          </div>
          <div className="flex items-center gap-1 bg-slate-950/70 p-1 rounded-xl clay-well">
            {cameraPresets.map((preset) => {
              const isActive = activeCameraPreset === preset.id;
              return (
                <button
                  key={preset.id}
                  onClick={() => onSelectCameraPreset(preset.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'clay-btn-blue text-white shadow-md'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Prime Color Tactile Feature Buttons */}
        <div className="flex items-center gap-2 flex-wrap justify-center">
          {/* Pet Talk - Prime Blue */}
          <button
            onClick={() => onOpenModal('pet')}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-bold clay-btn-blue cursor-pointer"
          >
            <MessageCircle size={15} />
            <span>Pet Talk</span>
          </button>

          {/* Music & Atmosphere - Prime Yellow / Gold */}
          <button
            onClick={() => onOpenModal('music')}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-bold clay-btn-yellow cursor-pointer"
          >
            <Music size={15} />
            <span>Music & Vibe</span>
          </button>

          {/* Memories - Prime Red / Ruby */}
          <button
            onClick={() => onOpenModal('memory')}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-bold clay-btn-red cursor-pointer"
          >
            <Camera size={15} />
            <span>Memories</span>
          </button>

          {/* Arcade - Neutral Slate Clay */}
          <button
            onClick={() => onOpenModal('games')}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-bold clay-btn-neutral hover:text-white cursor-pointer"
          >
            <Gamepad2 size={15} className="text-amber-400" />
            <span>Arcade</span>
          </button>

          {/* Secret Sanctuary - Indigo Clay */}
          <button
            onClick={() => onOpenModal('secret')}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-bold clay-btn-neutral hover:text-white cursor-pointer"
          >
            <Sparkles size={15} className="text-blue-400" />
            <span>Secret Sanctuary</span>
          </button>

          {/* Chaos Button - High-Impact Red Clay with Pop */}
          <button
            onClick={onTriggerChaos}
            className="flex items-center gap-2 px-4 py-2 text-xs font-black uppercase tracking-wider clay-btn-red cursor-pointer"
            title="Trigger spontaneous world chaos!"
          >
            <Zap size={14} className="fill-white" />
            <span>CHAOS</span>
          </button>

          {/* Audio Quick Mute Toggle */}
          <button
            onClick={onToggleMute}
            className="p-2 clay-btn-neutral text-slate-300 hover:text-white cursor-pointer"
            aria-label={isMuted ? 'Unmute music' : 'Mute music'}
            title={isMuted ? 'Unmute audio' : 'Mute audio'}
          >
            {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>
        </div>
      </div>
    </nav>
  );
};
