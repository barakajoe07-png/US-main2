import React, { useState } from 'react';
import { Sparkles, Search, X, Crown } from 'lucide-react';
import { PolaroidMemory } from '../../utils/polaroidMemories';
import { resolveEditorialMemoryPhoto } from '../../utils/editorialMedia';
import { useUserIdentity } from '../../context/UserIdentityContext';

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
  const { identity, partner, profile } = useUserIdentity();
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [editorNote, setEditorNote] = useState<string | null>(null);
  const [matchedMemories, setMatchedMemories] = useState<PolaroidMemory[]>([]);

  if (!isOpen) return null;

  const runAiEditorQuery = async (textQuery: string) => {
    if (!textQuery.trim()) return;
    setIsSearching(true);
    setEditorNote(null);

    try {
      const res = await fetch('/api/ai/editor-ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: textQuery,
          userRole: identity,
          memories: memories.map((m) => ({
            id: m.id,
            title: m.title,
            category: m.category,
            date: m.date,
            story: m.story,
            associatedTrack: m.associatedTrack,
          })),
        }),
      });
      const data = await res.json();
      if (data?.editorNote) {
        const idSet = new Set(Array.isArray(data.matchedIds) ? data.matchedIds : []);
        const matched = memories.filter((m) => idSet.has(m.id));
        setMatchedMemories(matched.length > 0 ? matched : memories.slice(0, 3));
        setEditorNote(`“${data.editorNote}”`);
        setIsSearching(false);
        return;
      }
    } catch {
      // Fallback below
    }

    const q = textQuery.toLowerCase();
    let matches = memories.filter((m) => {
      const text = `${m.title} ${m.story} ${m.category} ${m.associatedTrack || ''}`.toLowerCase();
      return q.split(' ').some((word) => word.length > 2 && text.includes(word));
    });
    if (matches.length === 0) matches = memories.slice(0, 3);
    setMatchedMemories(matches);
    setEditorNote(
      `“Pulled ${matches.length} moments for ${identity} around ‘${textQuery}’.”`
    );
    setIsSearching(false);
  };

  const handleEditorSearch = (e?: React.FormEvent) => {
    e?.preventDefault();
    void runAiEditorQuery(query);
  };

  const handleQuickPrompt = (promptText: string) => {
    setQuery(promptText);
    void runAiEditorQuery(promptText);
  };

  const quickPrompts =
    identity === 'Mrs. Slappy'
      ? [
          'Flower bouquet surprise',
          'Arguments won with zero evidence',
          'Quiet Sunday bed peace',
          'Nights laughing too much',
        ]
      : [
          'Delivering surprise flowers',
          'Times I lost the aux cord',
          'Midnight rain & burgers',
          'Quiet Sunday bed peace',
        ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="dialog-enter max-w-2xl w-full max-h-[90vh] overflow-y-auto bg-[#FAF7F2] border-2 border-[#141413] shadow-2xl p-6 sm:p-8 space-y-6 text-[#141413]"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#141413]/25 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#141413] text-[#D9F044] flex items-center justify-center">
              <Sparkles size={14} />
            </div>
            <div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-[#A84735] font-bold flex items-center gap-2">
                <span>ARCHIVE INTELLIGENCE</span>
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-[9px] font-mono font-bold ${profile.badgeBg}`}>
                  {identity === 'Mr. Slappy' ? <Crown size={10} /> : <Sparkles size={10} />}
                  <span>{identity}</span>
                </span>
              </div>
              <h3 className="font-display text-2xl font-bold">The Editor</h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 border border-[#141413]/20 text-[#827C70] hover:text-[#141413] cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Search Input */}
        <form onSubmit={handleEditorSearch} className="space-y-3">
          <div className="relative">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#827C70]" />
            <input
              type="text"
              placeholder={`e.g. ${identity === 'Mrs. Slappy' ? 'Show the birthday flower bouquet surprise' : 'Show times I surprised Mrs. Slappy'}`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-10 pr-24 py-3 border border-[#141413]/35 bg-white text-sm font-sans focus:outline-none focus:border-[#A84735]"
            />
            <button
              type="submit"
              disabled={isSearching}
              className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-[#141413] text-[#D9F044] text-xs font-mono font-bold hover:bg-[#8E3542] hover:text-white pressable cursor-pointer"
            >
              {isSearching ? 'Curating...' : 'Search'}
            </button>
          </div>

          {/* Quick Prompts */}
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-[#827C70]">
            <span>Try:</span>
            {quickPrompts.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => handleQuickPrompt(qp)}
                className="px-2.5 py-1 bg-[#EFE9DA] border border-[#141413]/20 hover:border-[#141413] text-[#141413] pressable cursor-pointer"
              >
                {qp}
              </button>
            ))}
          </div>
        </form>

        {/* Editor's Commentary Box */}
        {editorNote && (
          <div className="p-4 bg-[#EFE9DA] border border-[#141413] text-xs sm:text-sm font-serif italic text-[#141413]">
            {editorNote}
          </div>
        )}

        {/* Matched Memories List */}
        {matchedMemories.length > 0 && (
          <div className="space-y-3 pt-2">
            <div className="text-[10px] font-mono uppercase tracking-widest text-[#827C70]">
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
                    className="p-3 bg-white border border-[#141413]/30 hover:border-[#141413] pressable cursor-pointer group flex items-center gap-3"
                  >
                    <div className="w-16 h-16 overflow-hidden bg-neutral-900 border border-[#141413]/20 shrink-0">
                      <img src={img} alt={mem.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[9px] font-mono text-[#A84735] uppercase font-bold">
                        {mem.date}
                      </div>
                      <div className="font-display text-sm font-bold truncate text-[#141413] group-hover:text-[#A84735]">
                        {mem.title}
                      </div>
                      <p className="text-[11px] text-[#33312B] line-clamp-1 font-serif italic">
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
