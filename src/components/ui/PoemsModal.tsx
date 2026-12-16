import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  BookOpen,
  Heart,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Edit3,
  X,
  Camera,
  Feather,
  Cloud,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { audioEngine } from '../../utils/audioEngine';
import {
  PoemEntry,
  PoemMood,
  PoemAuthor,
  POEMS_STORAGE_KEY,
  POEM_MOOD_META,
  DEFAULT_POEMS,
  filterPoems,
  createPoemEntry,
  togglePoemFavoriteById,
  deletePoemById,
  getPoemReadingStats,
  normalizeStoredPoems,
} from '../../utils/poems';
import { useFirebase } from '../FirebaseProvider';
import {
  subscribeUserPoems,
  savePoemToFirestore,
  updatePoemContentInFirestore,
  togglePoemFavoriteInFirestore,
  deletePoemInFirestore,
} from '../../firebase';

export interface PoemsModalProps {
  onClose: () => void;
  onTurnIntoPolaroid?: (poem: PoemEntry) => void;
}

export const PoemsModal: React.FC<PoemsModalProps> = ({ onClose, onTurnIntoPolaroid }) => {
  const { user, isSyncActive } = useFirebase();

  const [poems, setPoems] = useState<PoemEntry[]>(() => {
    try {
      const saved = localStorage.getItem(POEMS_STORAGE_KEY);
      if (saved) return normalizeStoredPoems(JSON.parse(saved));
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_POEMS.map((p) => ({ ...p }));
  });

  const [selectedId, setSelectedId] = useState<string>(() => poems[0]?.id || '');
  const [moodFilter, setMoodFilter] = useState<PoemMood | 'all'>('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Compose / Edit state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPoemId, setEditingPoemId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftBody, setDraftBody] = useState('');
  const [draftMood, setDraftMood] = useState<PoemMood>('bed_peace');
  const [draftAuthor, setDraftAuthor] = useState<PoemAuthor>('Both');
  const [inspireTheme, setInspireTheme] = useState('');
  const [isInspiring, setIsInspiring] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(POEMS_STORAGE_KEY, JSON.stringify(poems));
    } catch {
      // Ignore quota errors
    }
  }, [poems]);

  // Real-time Firestore listener when signed in
  useEffect(() => {
    if (!isSyncActive || !user) return;
    const unsub = subscribeUserPoems(
      user.uid,
      (cloudPoems) => {
        if (cloudPoems.length > 0) {
          setPoems(cloudPoems);
          setSelectedId((prev) =>
            cloudPoems.some((p) => p.id === prev) ? prev : cloudPoems[0].id
          );
        }
      },
      (err) => {
        console.warn('Poems cloud sync notice:', err.message);
      }
    );
    return () => unsub();
  }, [isSyncActive, user]);

  // Keyboard Escape handler
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onClose]);

  const filteredPoems = useMemo(
    () => filterPoems(poems, moodFilter, searchQuery, favoritesOnly),
    [poems, moodFilter, searchQuery, favoritesOnly]
  );

  const selectedPoem = useMemo(
    () => filteredPoems.find((p) => p.id === selectedId) || filteredPoems[0] || poems[0] || null,
    [filteredPoems, selectedId, poems]
  );

  const stats = useMemo(
    () => (selectedPoem ? getPoemReadingStats(selectedPoem.body) : { lines: 0, words: 0, stanzas: 0 }),
    [selectedPoem]
  );

  const handleOpenCompose = useCallback((existing?: PoemEntry) => {
    audioEngine.playSfx('pop');
    if (existing) {
      setEditingPoemId(existing.id);
      setDraftTitle(existing.title);
      setDraftBody(existing.body);
      setDraftMood(existing.mood);
      setDraftAuthor(existing.author);
    } else {
      setEditingPoemId(null);
      setDraftTitle('');
      setDraftBody('');
      setDraftMood('bed_peace');
      setDraftAuthor('Both');
    }
    setIsFormOpen(true);
  }, []);

  const handleInspireWithGemini = useCallback(async () => {
    if (isInspiring) return;
    setIsInspiring(true);
    setStatusNote('Weaving stanza ideas...');
    try {
      const res = await fetch('/api/poems/inspire', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          theme: inspireTheme || draftTitle || 'quiet Sunday sunlight & vinyl warmth',
          mood: draftMood,
          draftLines: draftBody.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (data.title && !draftTitle.trim()) {
        setDraftTitle(String(data.title));
      }
      if (data.body) {
        setDraftBody((prev) => (prev.trim() ? `${prev.trim()}\n\n${data.body}` : String(data.body)));
        audioEngine.playSfx('bell');
        setStatusNote('Verse draft ready to personalize');
      }
    } catch {
      setStatusNote('Inspiration service busy — keep writing from the heart.');
    } finally {
      setIsInspiring(false);
    }
  }, [draftBody, draftMood, draftTitle, inspireTheme, isInspiring]);

  const handleSavePoem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftTitle.trim() || !draftBody.trim()) return;

    if (editingPoemId) {
      const updatedCover = POEM_MOOD_META[draftMood]?.accent || '#fbbf24';
      setPoems((prev) =>
        prev.map((p) =>
          p.id === editingPoemId
            ? {
                ...p,
                title: draftTitle.trim().slice(0, 120),
                body: draftBody.trim().slice(0, 4000),
                mood: draftMood,
                author: draftAuthor,
                coverColor: updatedCover,
                updatedAt: 'Updated just now',
              }
            : p
        )
      );
      setSelectedId(editingPoemId);
      setIsFormOpen(false);
      audioEngine.playSfx('pop');

      if (isSyncActive && user) {
        await updatePoemContentInFirestore(editingPoemId, {
          title: draftTitle.trim(),
          body: draftBody.trim(),
          mood: draftMood,
          author: draftAuthor,
          coverColor: updatedCover,
        });
      }
      return;
    }

    const created = createPoemEntry({
      title: draftTitle,
      body: draftBody,
      mood: draftMood,
      author: draftAuthor,
    });
    if (!created) return;

    setPoems((prev) => [created, ...prev]);
    setSelectedId(created.id);
    setIsFormOpen(false);
    audioEngine.playSfx('portal');
    confetti({ particleCount: 45, spread: 55, origin: { y: 0.65 } });

    if (isSyncActive && user) {
      await savePoemToFirestore(user.uid, created);
    }
  };

  const handleToggleFavorite = async (poem: PoemEntry) => {
    audioEngine.playSfx('purr');
    const nextVal = !poem.isFavorite;
    setPoems((prev) => togglePoemFavoriteById(prev, poem.id));
    if (isSyncActive && user) {
      try {
        await togglePoemFavoriteInFirestore(poem.id, nextVal);
      } catch {
        // Local state already updated; seed poems only exist locally until saved
      }
    }
  };

  const handleDeletePoem = async (poemId: string) => {
    audioEngine.playSfx('pop');
    const remaining = deletePoemById(poems, poemId);
    setPoems(remaining);
    if (selectedId === poemId) {
      setSelectedId(remaining[0]?.id || '');
    }
    if (isSyncActive && user) {
      try {
        await deletePoemInFirestore(poemId);
      } catch {
        // Seed poems live locally unless previously saved to Firestore
      }
    }
  };

  const selectedMeta = selectedPoem ? POEM_MOOD_META[selectedPoem.mood] : POEM_MOOD_META.bed_peace;

  return (
    <div className="fixed inset-0 z-[70] isolate flex items-center justify-center p-3 sm:p-6 bg-black/75">
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative z-10 isolate w-full max-w-5xl max-h-[92vh] flex flex-col cyber-hud-elevated bg-[#0c0818] border-amber-400/40 rounded-2xl shadow-2xl overflow-hidden">
        <div className="cyber-corner-tl" />
        <div className="cyber-corner-br" />

        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-amber-500/20 bg-black/50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/60 flex items-center justify-center text-amber-300">
              <BookOpen size={18} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-white text-sm sm:text-base font-black tracking-wide uppercase font-mono">
                  SLAPPY VERSE LIBRARY
                </h2>
                <span className="text-[10px] font-mono text-amber-300 px-2 py-0.5 rounded bg-amber-950/60 border border-amber-500/30">
                  {poems.length} POEMS
                </span>
                {isSyncActive && (
                  <span className="text-[10px] font-mono text-emerald-300 px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/30 flex items-center gap-1">
                    <Cloud size={10} />
                    <span>SYNCED</span>
                  </span>
                )}
              </div>
              <p className="text-slate-400 text-[11px] font-mono">
                Shared love poems, late-night verses & bedside stanzas
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleOpenCompose()}
              data-testid="poems-compose-btn"
              className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-mono font-black flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Plus size={14} />
              <span>Write Poem</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Poems Collection"
              className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-400 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        {/* Main Body Split */}
        <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden bg-[#0a0613]">
          {/* Left Sidebar: Filters & Poem List */}
          <aside className="w-full md:w-80 border-b md:border-b-0 md:border-r border-slate-800/80 flex flex-col bg-[#0e0a1a] max-h-60 md:max-h-none">
            <div className="p-3 space-y-2.5 border-b border-slate-800/70">
              <div className="relative">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search titles or lines..."
                  className="w-full clay-well pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-400 rounded-lg"
                />
              </div>

              <div className="flex items-center gap-1.5 flex-wrap pb-0.5">
                <button
                  type="button"
                  onClick={() => setMoodFilter('all')}
                  className={`px-2 py-1 rounded text-[10px] font-mono font-bold whitespace-nowrap cursor-pointer border ${
                    moodFilter === 'all'
                      ? 'bg-amber-400 text-slate-950 border-amber-300'
                      : 'bg-slate-900 text-slate-300 border-slate-700 hover:text-white'
                  }`}
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={() => setFavoritesOnly((prev) => !prev)}
                  className={`px-2 py-1 rounded text-[10px] font-mono font-bold whitespace-nowrap cursor-pointer border flex items-center gap-1 ${
                    favoritesOnly
                      ? 'bg-rose-600 text-white border-rose-400'
                      : 'bg-slate-900 text-slate-300 border-slate-700 hover:text-white'
                  }`}
                >
                  <Heart size={10} className={favoritesOnly ? 'fill-current' : ''} />
                  <span>Favs</span>
                </button>
                {(Object.keys(POEM_MOOD_META) as PoemMood[]).map((mKey) => (
                  <button
                    key={mKey}
                    type="button"
                    onClick={() => setMoodFilter(mKey)}
                    className={`px-2 py-1 rounded text-[10px] font-mono font-bold whitespace-nowrap cursor-pointer border ${
                      moodFilter === mKey
                        ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                        : 'bg-slate-900 text-slate-300 border-slate-700 hover:text-white'
                    }`}
                  >
                    {POEM_MOOD_META[mKey].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
              {filteredPoems.length === 0 ? (
                <div className="text-center py-8 px-3 text-xs text-slate-400 font-mono">
                  No poems match this filter. Write a new verse or clear filters.
                </div>
              ) : (
                filteredPoems.map((poem) => {
                  const isActive = selectedPoem?.id === poem.id && !isFormOpen;
                  const meta = POEM_MOOD_META[poem.mood] || POEM_MOOD_META.bed_peace;
                  return (
                    <button
                      key={poem.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(poem.id);
                        setIsFormOpen(false);
                        audioEngine.playSfx('pop');
                      }}
                      className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                        isActive
                          ? 'bg-amber-950/35 border-amber-400/70 shadow-lg'
                          : 'bg-slate-900/60 border-slate-800 hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-serif font-bold text-white text-xs sm:text-sm line-clamp-1">
                          {poem.title}
                        </span>
                        {poem.isFavorite && (
                          <Heart size={12} className="text-rose-400 fill-rose-400 shrink-0 mt-0.5" />
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 font-serif italic line-clamp-2 mt-1">
                        {poem.body.split('\n')[0]}
                      </p>
                      <div className="flex items-center justify-between mt-2 text-[10px] font-mono">
                        <span className={`px-1.5 py-0.5 rounded border ${meta.badgeClass}`}>
                          {meta.label}
                        </span>
                        <span className="text-slate-400">{poem.author}</span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          {/* Right Pane: Reader OR Compose/Edit Form */}
          <section className="flex-1 overflow-y-auto p-5 sm:p-7 flex flex-col justify-between">
            {isFormOpen ? (
              <form onSubmit={handleSavePoem} className="max-w-2xl mx-auto w-full space-y-4">
                <div className="flex items-center justify-between pb-2.5 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <Feather size={16} className="text-amber-400" />
                    <h3 className="text-sm font-mono font-black text-white uppercase">
                      {editingPoemId ? 'Edit Poem Stanza' : 'Compose New Verse'}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="text-xs font-mono text-slate-400 hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>

                {/* Gemini Inspiration Assistant */}
                <div className="rounded-xl bg-amber-950/25 border border-amber-500/30 p-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <input
                    type="text"
                    value={inspireTheme}
                    onChange={(e) => setInspireTheme(e.target.value)}
                    placeholder="Optional prompt theme (e.g. midnight ramen, coastal sunset)..."
                    className="flex-1 clay-well px-3 py-1.5 text-xs text-white placeholder-slate-400 focus:outline-none rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={handleInspireWithGemini}
                    disabled={isInspiring}
                    className="px-3.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 text-xs font-mono font-black flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Sparkles size={13} />
                    <span>{isInspiring ? 'Writing...' : 'Co-Write Stanza'}</span>
                  </button>
                </div>
                {statusNote && (
                  <p className="text-[11px] font-mono text-cyan-300">{statusNote}</p>
                )}

                <div>
                  <label className="type-kicker text-slate-300 block mb-1">Poem Title</label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    placeholder="e.g. Tea Kettle at Dawn"
                    className="w-full clay-well px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-400 rounded-xl"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="type-kicker text-slate-300 block mb-1">Atmosphere Mood</label>
                    <select
                      value={draftMood}
                      onChange={(e) => setDraftMood(e.target.value as PoemMood)}
                      className="w-full clay-well px-3.5 py-2 text-xs text-white bg-slate-950 focus:outline-none rounded-xl"
                    >
                      {(Object.keys(POEM_MOOD_META) as PoemMood[]).map((mKey) => (
                        <option key={mKey} value={mKey}>
                          {POEM_MOOD_META[mKey].label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="type-kicker text-slate-300 block mb-1">Author</label>
                    <select
                      value={draftAuthor}
                      onChange={(e) => setDraftAuthor(e.target.value as PoemAuthor)}
                      className="w-full clay-well px-3.5 py-2 text-xs text-white bg-slate-950 focus:outline-none rounded-xl"
                    >
                      <option value="Both">Both of Us</option>
                      <option value="Mr. Slappy">Mr. Slappy</option>
                      <option value="Mrs. Slappy">Mrs. Slappy</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="type-kicker text-slate-300 block mb-1">Stanzas & Lines</label>
                  <textarea
                    required
                    rows={7}
                    maxLength={4000}
                    value={draftBody}
                    onChange={(e) => setDraftBody(e.target.value)}
                    placeholder="Write your lines here..."
                    className="w-full clay-well px-4 py-3 text-sm font-serif text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-400 rounded-xl leading-relaxed"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="px-4 py-2 text-xs font-mono text-slate-400 hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono font-black text-xs cursor-pointer"
                  >
                    {editingPoemId ? 'Update Poem' : 'Save to Collection'}
                  </button>
                </div>
              </form>
            ) : selectedPoem ? (
              <div className="max-w-2xl mx-auto w-full space-y-6">
                {/* Poem Card */}
                <article
                  className={`rounded-2xl border border-amber-500/25 bg-gradient-to-br ${selectedMeta.coverGradient} p-6 sm:p-8 shadow-2xl space-y-5`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
                    <div>
                      <span className={`inline-block px-2 py-0.5 rounded border text-[10px] font-mono font-bold mb-2 ${selectedMeta.badgeClass}`}>
                        {selectedMeta.label}
                      </span>
                      <h3 className="text-xl sm:text-2xl font-serif font-bold text-white leading-tight">
                        {selectedPoem.title}
                      </h3>
                      <div className="text-xs font-mono text-slate-400 mt-1">
                        By {selectedPoem.author} · {selectedPoem.updatedAt}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleToggleFavorite(selectedPoem)}
                        aria-label="Toggle favorite poem"
                        className={`p-2 rounded-lg border cursor-pointer transition-colors ${
                          selectedPoem.isFavorite
                            ? 'bg-rose-600/80 border-rose-400 text-white'
                            : 'bg-black/40 border-slate-700 text-slate-300 hover:text-white'
                        }`}
                      >
                        <Heart size={15} className={selectedPoem.isFavorite ? 'fill-current' : ''} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenCompose(selectedPoem)}
                        aria-label="Edit poem"
                        className="p-2 rounded-lg bg-black/40 border border-slate-700 hover:border-cyan-400 text-slate-300 hover:text-white cursor-pointer"
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePoem(selectedPoem.id)}
                        aria-label={`Delete poem "${selectedPoem.title}"`}
                        className="p-2 rounded-lg bg-black/40 border border-slate-700 hover:border-rose-400 text-slate-300 hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  {/* Verse Stanzas */}
                  <div className="font-serif text-base sm:text-lg text-slate-100 leading-loose whitespace-pre-line tracking-wide">
                    {selectedPoem.body}
                  </div>

                  {/* Reading Telemetry & Polaroid Action */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10 text-[11px] font-mono text-slate-400">
                    <div>
                      {stats.stanzas} {stats.stanzas === 1 ? 'stanza' : 'stanzas'} · {stats.lines} lines · {stats.words} words
                    </div>
                    {onTurnIntoPolaroid && (
                      <button
                        type="button"
                        onClick={() => onTurnIntoPolaroid(selectedPoem)}
                        className="px-3 py-1.5 rounded-lg bg-rose-600/85 hover:bg-rose-500 text-white font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Camera size={12} />
                        <span>Pin as Polaroid Memory</span>
                      </button>
                    )}
                  </div>
                </article>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-12 space-y-3">
                <BookOpen size={32} className="text-amber-400" />
                <h3 className="text-base font-bold text-white">Your Bookshelf is Empty</h3>
                <p className="text-xs text-slate-400 max-w-sm">
                  Start your shared anthology by composing your first verse together.
                </p>
                <button
                  type="button"
                  onClick={() => handleOpenCompose()}
                  className="px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-mono font-black text-xs cursor-pointer"
                >
                  Write First Poem
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
