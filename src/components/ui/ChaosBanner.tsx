import React, { useEffect, useState } from 'react';
import { Zap, X } from 'lucide-react';
import { ChaosEvent } from '../../utils/gameLogic';

export interface ChaosBannerProps {
  event: ChaosEvent | null;
  onEndChaos: () => void;
}

export const ChaosBanner: React.FC<ChaosBannerProps> = ({ event, onEndChaos }) => {
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    if (!event) return;
    setTimeLeft(event.durationSeconds);
  }, [event]);

  useEffect(() => {
    if (!event || timeLeft <= 0) return;

    const timer = setTimeout(() => {
      if (timeLeft <= 1) {
        onEndChaos();
      }
      setTimeLeft((t) => t - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [event, timeLeft, onEndChaos]);

  if (!event || timeLeft <= 0) return null;

  return (
    <div className="fixed top-5 left-1/2 -translate-x-1/2 z-40 w-auto max-w-lg px-4 pointer-events-auto">
      <div className="clay-surface px-5 py-3.5 flex items-center justify-between gap-4 border-rose-500/40">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl clay-btn-red flex items-center justify-center text-white shrink-0">
            <Zap size={20} className="fill-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-rose-400">
                CHAOS ACTIVE
              </span>
              <span className="text-slate-500" aria-hidden="true">·</span>
              <span className="text-xs font-mono font-bold text-amber-300">
                {timeLeft}s remaining
              </span>
            </div>
            <h4 className="text-sm font-black text-white leading-tight">{event.name}</h4>
            <p className="text-[11px] text-slate-300 leading-snug">{event.description}</p>
          </div>
        </div>

        <button
          onClick={onEndChaos}
          className="p-1.5 clay-btn-neutral text-slate-300 hover:text-white shrink-0 cursor-pointer"
          title="End chaos"
        >
          <X size={15} />
        </button>
      </div>
    </div>
  );
};
