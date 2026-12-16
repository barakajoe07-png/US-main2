import React from 'react';
import { Sparkles, Music, Heart, ArrowRight } from 'lucide-react';

export interface WelcomeModalProps {
  onEnterWorld: (playMusic: boolean) => void;
}

export const WelcomeModal: React.FC<WelcomeModalProps> = ({ onEnterWorld }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 clay-backdrop">
      <div className="relative w-full max-w-md p-8 clay-surface-elevated text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl clay-btn-blue flex items-center justify-center text-white mx-auto shadow-xl">
          <Sparkles size={32} />
        </div>

        <div>
          <div className="type-kicker text-blue-400 mb-2 font-mono">
            Mr. & Mrs. Slappy · One 3D Universe · Bed Peace
          </div>
          <h1 className="type-display font-black text-white tracking-wide uppercase">
            MR. & MRS. SLAPPY
          </h1>
          <p className="type-body text-slate-300 mt-3 leading-relaxed">
            Welcome to your interactive 3D loft world. Zoom right into the DJ deck to spin tunes, open the fridge for midnight munchies, roll up at the Jhené Aiko Bed Peace sanctuary, and hang out with Pixel.
          </p>
        </div>

        <div className="space-y-3 pt-2">
          <button
            onClick={() => onEnterWorld(true)}
            className="w-full py-4 px-6 clay-btn-blue font-black text-sm flex items-center justify-center gap-2 cursor-pointer group"
          >
            <Music size={17} />
            <span>Enter Loft with Music</span>
            <ArrowRight size={17} className="group-hover:translate-x-1 transition-transform" />
          </button>

          <button
            onClick={() => onEnterWorld(false)}
            className="w-full py-3 px-5 clay-btn-neutral text-xs font-semibold cursor-pointer"
          >
            Enter Quietly (Music Off)
          </button>
        </div>

        <div className="flex items-center justify-center gap-1.5 type-meta text-slate-400 pt-3 border-t border-slate-800">
          <span>Crafted for Mr. & Mrs. Slappy</span>
          <Heart size={11} className="text-rose-500 fill-rose-500" />
        </div>
      </div>
    </div>
  );
};
