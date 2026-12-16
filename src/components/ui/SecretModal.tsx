import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Heart,
  Moon,
  Lock,
  Unlock,
  Send,
} from 'lucide-react';

export interface SecretModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SecretModal: React.FC<SecretModalProps> = ({ isOpen, onClose }) => {
  const [letters, setLetters] = useState([
    {
      id: 'let_1',
      title: 'For When The World Feels Too Loud',
      content:
        "Hey favorite human. If today was draining or chaotic, remember that this little loft — and our corner of the universe — is always safe, warm, and yours. Kick your shoes off, put on your track, and let me handle dinner tonight. You're doing amazing.",
      date: 'October 12, 2025',
      isUnlocked: true,
    },
    {
      id: 'let_2',
      title: 'Our Next Spontaneous Escape (Secret Pact)',
      content:
        "Bucket list pact: Next summer we rent an electric camper, drive up the Pacific coast with zero itinerary, pack the portable DJ decks, and watch the waves crash under the neon sunset. Ready?",
      date: 'January 01, 2026',
      isUnlocked: true,
    },
    {
      id: 'let_3',
      title: 'Open On Our Next Anniversary',
      content:
        'Every single day with you feels like our own private adventure game. Thank you for dancing in grocery store aisles, staying awake till 4 AM to talk about nothing and everything, and choosing me every day.',
      date: 'Locked until October',
      isUnlocked: false,
    },
  ]);

  const [activeLetterId, setActiveLetterId] = useState<string>('let_1');
  const [newNote, setNewNote] = useState('');
  const [isAddingNote, setIsAddingNote] = useState(false);

  const activeLetter = letters.find((l) => l.id === activeLetterId) || letters[0];

  const handleAddPrivateNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;

    const item = {
      id: `let_${Date.now()}`,
      title: 'Spontaneous Late-Night Note',
      content: newNote,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      isUnlocked: true,
    };

    setLetters((prev) => [item, ...prev]);
    setActiveLetterId(item.id);
    setNewNote('');
    setIsAddingNote(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 clay-backdrop">
      <div className="relative w-full max-w-3xl clay-surface-elevated overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/60 bg-slate-900/40">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 clay-btn-blue flex items-center justify-center text-white shrink-0">
              <Sparkles size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="type-heading">The Secret Sanctuary</h2>
                <span className="text-slate-500" aria-hidden="true">·</span>
                <span className="type-kicker text-blue-400">Private & Intimate</span>
              </div>
              <p className="type-meta text-slate-400">Starlit Letters · Open-When Notes · Future Dreams</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 clay-btn-neutral text-slate-400 hover:text-white cursor-pointer"
          >
            <X size={17} />
          </button>
        </div>

        {/* Body Split */}
        <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
          {/* Letters Sidebar */}
          <div className="w-full md:w-64 border-b md:border-b-0 md:border-r border-slate-800 p-4 space-y-2.5 overflow-y-auto bg-slate-950/40">
            <div className="flex items-center justify-between mb-2">
              <span className="type-kicker text-slate-400">
                Letters & Pacts
              </span>
              <button
                onClick={() => setIsAddingNote(!isAddingNote)}
                className="type-meta text-blue-400 hover:text-blue-300 cursor-pointer font-bold"
              >
                {isAddingNote ? 'Cancel' : '+ Write Note'}
              </button>
            </div>

            {letters.map((letItem) => {
              const isSelected = letItem.id === activeLetterId;
              return (
                <button
                  key={letItem.id}
                  onClick={() => {
                    if (letItem.isUnlocked) {
                      setActiveLetterId(letItem.id);
                      setIsAddingNote(false);
                    }
                  }}
                  className={`w-full text-left p-3.5 rounded-xl transition-all cursor-pointer flex items-center justify-between ${
                    isSelected
                      ? 'clay-btn-blue text-white'
                      : 'clay-surface text-slate-300 hover:border-slate-600'
                  } ${!letItem.isUnlocked ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <div className="pr-2">
                    <div className="type-title truncate">{letItem.title}</div>
                    <div className="type-meta text-slate-400 mt-0.5">{letItem.date}</div>
                  </div>
                  {letItem.isUnlocked ? (
                    <Unlock size={14} className="text-blue-300 shrink-0" />
                  ) : (
                    <Lock size={14} className="text-slate-500 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Letter Reader / Writer */}
          <div className="flex-1 p-6 overflow-y-auto flex flex-col justify-between bg-slate-950/20">
            {isAddingNote ? (
              <form onSubmit={handleAddPrivateNote} className="space-y-4">
                <h3 className="type-title text-white flex items-center gap-2">
                  <Heart size={16} className="text-rose-400" />
                  Leave a Private Note in the Secret Sanctuary
                </h3>
                <textarea
                  required
                  rows={6}
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Write something intimate, funny, or sweet that only the two of you will see..."
                  className="w-full clay-well p-4 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 leading-relaxed"
                />
                <button
                  type="submit"
                  className="px-6 py-3 clay-btn-blue text-xs font-bold flex items-center gap-2 cursor-pointer"
                >
                  <Send size={14} />
                  <span>Seal Note in Vault</span>
                </button>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-blue-300 border-b border-slate-800 pb-3">
                  <span className="type-title text-blue-300">{activeLetter.title}</span>
                  <span className="type-meta font-mono text-slate-400">{activeLetter.date}</span>
                </div>

                <div className="p-6 clay-surface text-slate-100 text-sm leading-loose whitespace-pre-line font-serif italic">
                  "{activeLetter.content}"
                </div>

                <div className="flex items-center gap-2 type-meta text-slate-400 pt-2 font-medium">
                  <Moon size={14} className="text-blue-400" />
                  <span>Found on the high mezzanine star-terrace. Kept safe in our universe.</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
