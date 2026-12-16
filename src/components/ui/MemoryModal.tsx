import React, { useState, useEffect } from 'react';
import {
  X,
  Camera,
  Plus,
  Calendar,
  Tag,
  Music,
  Trash2,
} from 'lucide-react';

export interface MemoryItem {
  id: string;
  category: string;
  title: string;
  detail: string;
  date: string;
  tags: string[];
  photoUrl: string;
  songTitle?: string;
}

export interface MemoryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MemoryModal: React.FC<MemoryModalProps> = ({ isOpen, onClose }) => {
  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);

  // New memory form state
  const [title, setTitle] = useState('');
  const [detail, setDetail] = useState('');
  const [category, setCategory] = useState('milestone');
  const [photoUrl, setPhotoUrl] = useState('');
  const [songTitle, setSongTitle] = useState('');
  const [tagInput, setTagInput] = useState('');

  const fetchMemories = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/memories');
      const data = await res.json();
      if (Array.isArray(data.memories)) {
        setMemories(data.memories);
      }
    } catch (err) {
      console.warn('Failed to load memories:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchMemories();
    }
  }, [isOpen]);

  const handleCreateMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !detail.trim()) return;

    try {
      const tags = tagInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const res = await fetch('/api/memories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          detail,
          category,
          photoUrl: photoUrl || 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=800&q=80',
          songTitle: songTitle || 'Shared Frequency',
          tags,
        }),
      });

      const data = await res.json();
      if (data.memory) {
        setMemories((prev) => [data.memory, ...prev]);
        setIsAdding(false);
        setTitle('');
        setDetail('');
        setPhotoUrl('');
        setSongTitle('');
        setTagInput('');
      }
    } catch (err) {
      console.error('Failed to create memory:', err);
    }
  };

  const handleDeleteMemory = async (id: string) => {
    try {
      await fetch(`/api/memories/${id}`, { method: 'DELETE' });
      setMemories((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      console.error('Failed to delete memory:', err);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 clay-backdrop">
      <div className="relative w-full max-w-3xl clay-surface-elevated overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/60 bg-slate-900/40">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 clay-btn-red flex items-center justify-center text-white shrink-0">
              <Camera size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="type-heading">Memory Universe</h2>
                <span className="text-slate-500" aria-hidden="true">·</span>
                <span className="type-kicker text-rose-400">Our Shared Story</span>
              </div>
              <p className="type-meta text-slate-400">Milestones · Inside Jokes · Spontaneous Adventures</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsAdding(!isAdding)}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold clay-btn-red cursor-pointer"
            >
              <Plus size={15} />
              <span>{isAdding ? 'Cancel' : 'Add Memory'}</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 clay-btn-neutral text-slate-400 hover:text-white cursor-pointer"
            >
              <X size={17} />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* Add New Memory Form in Tactile Clay Well */}
          {isAdding && (
            <form
              onSubmit={handleCreateMemory}
              className="p-5 rounded-2xl clay-surface space-y-4 mb-4 border border-rose-500/30"
            >
              <h3 className="type-title text-white flex items-center gap-2">
                <Plus size={16} className="text-rose-400" />
                Add a New Memory to the 3D Loft
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="type-kicker text-slate-300 block mb-1">Memory Title</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. 3 AM Waffle House Escape"
                    className="w-full clay-well px-3.5 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-rose-500"
                  />
                </div>

                <div>
                  <label className="type-kicker text-slate-300 block mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full clay-well px-3.5 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-rose-500"
                  >
                    <option value="milestone">Relationship Milestone</option>
                    <option value="inside_joke">Inside Joke</option>
                    <option value="activity">Spontaneous Adventure</option>
                    <option value="song">Music Memory</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="type-kicker text-slate-300 block mb-1">What happened?</label>
                <textarea
                  required
                  rows={3}
                  value={detail}
                  onChange={(e) => setDetail(e.target.value)}
                  placeholder="Tell the funny, sweet, or chaotic story behind this moment..."
                  className="w-full clay-well px-3.5 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-rose-500 leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="type-kicker text-slate-300 block mb-1">Photo URL (Optional)</label>
                  <input
                    type="url"
                    value={photoUrl}
                    onChange={(e) => setPhotoUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full clay-well px-3.5 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-rose-500"
                  />
                </div>
                <div>
                  <label className="type-kicker text-slate-300 block mb-1">Associated Song</label>
                  <input
                    type="text"
                    value={songTitle}
                    onChange={(e) => setSongTitle(e.target.value)}
                    placeholder="e.g. Electric Feel"
                    className="w-full clay-well px-3.5 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-rose-500"
                  />
                </div>
                <div>
                  <label className="type-kicker text-slate-300 block mb-1">Tags (comma-separated)</label>
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    placeholder="roadtrip, laugh, rave"
                    className="w-full clay-well px-3.5 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-rose-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold clay-btn-red cursor-pointer"
                >
                  Save to World
                </button>
              </div>
            </form>
          )}

          {/* Memory List Cards */}
          {isLoading ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              Loading our little universe memories...
            </div>
          ) : memories.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-xs">
              No memories logged yet. Add your first memory above!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {memories.map((mem) => (
                <div
                  key={mem.id}
                  className="clay-surface overflow-hidden flex flex-col justify-between hover:border-slate-600/80 transition-all"
                >
                  {mem.photoUrl && (
                    <div className="h-44 w-full overflow-hidden relative">
                      <img
                        src={mem.photoUrl}
                        alt={mem.title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      <div className="absolute top-3 left-3 bg-slate-950/80 backdrop-blur-sm px-2.5 py-1 rounded-lg type-kicker text-rose-300 border border-white/10">
                        {mem.category.replace('_', ' ')}
                      </div>
                    </div>
                  )}

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <h4 className="type-title text-white">{mem.title}</h4>
                        <button
                          onClick={() => handleDeleteMemory(mem.id)}
                          className="text-slate-500 hover:text-rose-400 transition-colors p-1 cursor-pointer"
                          title="Delete memory"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>

                      <p className="type-body text-slate-300 leading-relaxed mb-3">
                        {mem.detail}
                      </p>
                    </div>

                    {/* Editorial Text Metadata Hierarchy */}
                    <div className="space-y-2 pt-2 border-t border-slate-800 type-meta text-slate-400">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <Calendar size={12} className="text-slate-500" />
                          <span>{mem.date}</span>
                        </span>
                        {mem.songTitle && (
                          <span className="flex items-center gap-1 text-amber-400 font-medium">
                            <Music size={12} />
                            <span>{mem.songTitle}</span>
                          </span>
                        )}
                      </div>

                      {mem.tags && mem.tags.length > 0 && (
                        <div className="flex items-center gap-1.5 flex-wrap text-[10px] text-slate-400">
                          <Tag size={11} className="text-slate-500" />
                          {mem.tags.map((t, idx) => (
                            <span key={idx} className="font-mono">
                              #{t}
                              {idx < mem.tags.length - 1 && <span className="text-slate-600 ml-1">·</span>}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
