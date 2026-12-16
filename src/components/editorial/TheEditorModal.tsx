import React, { useState } from 'react';
import { Sparkles, Search, X, Check, ArrowRight, Disc3, BookOpen } from 'lucide-react';
import { PolaroidMemory } from '../../utils/polaroidMemories';
import { resolveEditorialMemoryPhoto } from '../../utils/editorialMedia';

export interface TheEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  memories: PolaroidMemory[];
  onSelectMemory: (mem: PolaroidMemory) => void;
}

export const TheEditorModal: React.FC<TheEditorModalProps> = ({
  isOpen,
  onClose,
  memories,
  onSelectMemory,
}) => {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [editorNote, setEditorNote] = useState<string | null>(null);
  const [matchedMemories, setMatchedMemories] = useState<PolaroidMemory[]>([]);

  if (!isOpen) return null;

  const handleEditorSearch = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!query.trim()) return;

    setIsSearching(true);
    setEditorNote(null);

    setTimeout(() => {
      const q = query.toLowerCase();
      // Search across memories
      let matches = memories.filter((m) => {
        const text = `${m.title} ${m.story} ${m.category} ${m.associatedTrack || ''}`.toLowerCase();
        return q.split(' ').some((word) => word.length > 2 && text.includes(word));
      });

      if (matches.length === 0) {
        matches = memories.slice(0, 3);
      }

      setMatchedMemories(matches);

      if (q.includes('laugh') || q.includes('funny') || q.includes('joke')) {
        setEditorNote(
          '“Here are the records where laughter levels exceeded safe municipal noise codes. Proceed with fond chuckles.”'
        );
      } else if (q.includes('rain') || q.includes('burger') || q.includes('late')) {
        setEditorNote(
          '“Located archives of our midnight adventures. 100% genuine memories, zero fabricated lore.”'
        );
      } else if (q.includes('quiet') || q.includes('bed peace') || q.includes('morning')) {
        setEditorNote(
          '“Found our sacred Sunday sanctuary logs. Low BPM, warm linen, tea on the bedside table.”'
        );
      } else {
        setEditorNote(
          `“Editor report for ‘${query}’: Found ${matches.length} matching moments in the Slappy Index archive.”`
        );
      }

      setIsSearching(false);
    }, 450);
  };

  const handleQuickPrompt = (promptText: string) => {
    setQuery(promptText);
    setTimeout(() => {
      const q = promptText.toLowerCase();
      let matches = memories.filter((m) => {
        const text = `${m.title} ${m.story} ${m.category}`.toLowerCase();
        return q.split(' ').some((word) => word.length > 2 && text.includes(word));
      });
      if (matches.length === 0) matches = memories.slice(0, 3);
      setMatchedMemories(matches);
      setEditorNote(`“Editor curated view for: ‘${promptText}’.”`);
    }, 200);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-w-2xl w-full max-h-[90vh] overflow-y-auto rounded-2xl bg-[#FAF7F2] border-2 border-[#1F1B18] shadow-2xl p-6 sm:p-8 space-y-6 text-[#1F1B18]"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#EAE1D8] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#1F1B18] text-[#D9F944] flex items-center justify-center">
              <Sparkles size={14} />
            </div>
            <div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-[#7D3C46] font-semibold">
                ARCHIVE INTELLIGENCE
              </div>
              <h3 className="font-display text-2xl font-bold">The Editor</h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-[#8A8078] hover:text-[#1F1B18] cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <p className="text-xs text-[#5C534D] leading-relaxed">
          Ask The Editor to locate authentic memories using natural language. The Editor only references
          genuine records saved in the index and never invents fake shared memories.
        </p>

        {/* Search Input */}
        <form onSubmit={handleEditorSearch} className="space-y-3">
          <div className="relative">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8A8078]" />
            <input
              type="text"
              placeholder="e.g. Show me nights when we were laughing too much"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-10 pr-24 py-3 rounded-xl border border-[#D5C9BE] bg-white text-sm font-sans focus:outline-none focus:border-[#7D3C46] shadow-sm"
            />
            <button
              type="submit"
              disabled={isSearching}
              className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 rounded-lg bg-[#1F1B18] text-white text-xs font-mono font-bold hover:bg-[#7D3C46] transition-colors cursor-pointer"
            >
              {isSearching ? 'Curating...' : 'Search'}
            </button>
          </div>

          {/* Quick Prompts */}
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-[#8A8078]">
            <span>Try:</span>
            {[
              'Nights laughing too much',
              'Midnight rain & burgers',
              'Quiet Sunday bed peace',
              'Joshua Tree stars',
            ].map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => handleQuickPrompt(qp)}
                className="px-2 py-0.5 rounded bg-[#EAE1D8] hover:bg-[#D5C9BE] text-[#1F1B18] transition-colors cursor-pointer"
              >
                {qp}
              </button>
            ))}
          </div>
        </form>

        {/* Editor's Commentary Box */}
        {editorNote && (
          <div className="p-4 rounded-xl bg-[#E8E3F5]/70 border border-[#D3CBE5] text-xs font-serif italic text-[#1F1B18]">
            {editorNote}
          </div>
        )}

        {/* Matched Memories List */}
        {matchedMemories.length > 0 && (
          <div className="space-y-3 pt-2">
            <div className="text-[10px] font-mono uppercase tracking-widest text-[#8A8078]">
              MATCHING ARCHIVE MOMENTS ({matchedMemories.length})
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {matchedMemories.map((mem) => {
                const img = resolveEditorialMemoryPhoto(mem.id, mem.imageUrl);
                return (
                  <div
                    key={mem.id}
                    onClick={() => {
                      onSelectMemory(mem);
                      onClose();
                    }}
                    className="p-3 rounded-xl bg-white border border-[#E3D9D0] hover:border-[#1F1B18] transition-all cursor-pointer group flex items-center gap-3 shadow-sm"
                  >
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-neutral-900 shrink-0">
                      <img src={img} alt={mem.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[9px] font-mono text-[#7D3C46] uppercase font-semibold">
                        {mem.date}
                      </div>
                      <div className="font-display text-sm font-bold truncate text-[#1F1B18] group-hover:text-[#7D3C46]">
                        {mem.title}
                      </div>
                      <p className="text-[11px] text-[#5C534D] line-clamp-1">
                        {mem.story}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
