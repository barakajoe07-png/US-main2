import React, { useState, useMemo, useCallback } from 'react';
import { Heart, Plus, Search, Sparkles, Trash2, Edit3, Camera, Feather } from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  PoemEntry,
  PoemMood,
  PoemAuthor,
  POEM_MOOD_META,
  filterPoems,
  createPoemEntry,
  togglePoemFavoriteById,
  deletePoemById,
  getPoemReadingStats,
} from '../../utils/poems';
import { resolveEditorialPoemPhoto } from '../../utils/editorialMedia';
import { audioEngine } from '../../utils/audioEngine';
import { useFirebase } from '../FirebaseProvider';
import {
  savePoemToFirestore,
  updatePoemContentInFirestore,
  togglePoemFavoriteInFirestore,
  deletePoemInFirestore,
} from '../../firebase';

export interface PoemsSectionProps {
  poems: PoemEntry[];
  onChangePoems: React.Dispatch<React.SetStateAction<PoemEntry[]>>;
  onTurnIntoMemory: (poem: PoemEntry) => void;
}

export const PoemsSection: React.FC<PoemsSectionProps> = ({
  poems,
  onChangePoems,
  onTurnIntoMemory,
}) => {
  const { user, isSyncActive } = useFirebase();

  const [moodFilter, setMoodFilter] = useState<PoemMood | 'all'>('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Compose / Edit Drawer State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPoemId, setEditingPoemId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftBody, setDraftBody] = useState('');
  const [draftMood, setDraftMood] = useState<PoemMood>('bed_peace');
  const [draftAuthor, setDraftAuthor] = useState<PoemAuthor>('Both');
  const [inspireTheme, setInspireTheme] = useState('');
  const [isInspiring, setIsInspiring] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const filteredPoems = useMemo(
    () => filterPoems(poems, moodFilter, searchQuery, favoritesOnly),
    [poems, moodFilter, searchQuery, favoritesOnly]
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
    setStatusNote(null);
    setIsFormOpen(true);
  }, []);

  const handleInspireWithGemini = useCallback(async () => {
    if (isInspiring) return;
    setIsInspiring(true);
    setStatusNote('Composing a gentle draft...');
    try {
      const res = await fetch('/api/poems/inspire', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          theme: inspireTheme || draftTitle || 'slow Sunday morning coffee and quiet love',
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
        setStatusNote('Stanza suggestion added below — edit freely to make it yours.');
      }
    } catch {
      setStatusNote('Draft helper is resting — write straight from the heart.');
    } finally {
      setIsInspiring(false);
    }
  }, [draftBody, draftMood, draftTitle, inspireTheme, isInspiring]);

  const handleSavePoem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftTitle.trim() || !draftBody.trim()) return;

    if (editingPoemId) {
      const updatedCover = POEM_MOOD_META[draftMood]?.accent || '#fbbf24';
      onChangePoems((prev) =>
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
      setIsFormOpen(false);
      audioEngine.playSfx('pop');

      if (isSyncActive && user) {
        await updatePoemContentInFirestore(editingPoemId, {
          title: draftTitle.trim(),
          body: draftBody.trim(),
          mood: draftMood,
          author: draftAuthor,
          coverColor: updatedCover,
        }).catch(() => {});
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

    onChangePoems((prev) => [created, ...prev]);
    setIsFormOpen(false);
    audioEngine.playSfx('portal');
    confetti({ particleCount: 35, spread: 50, origin: { y: 0.6 } });

    if (isSyncActive && user) {
      await savePoemToFirestore(user.uid, created).catch(() => {});
    }
  };

  const handleToggleFavorite = async (poem: PoemEntry) => {
    audioEngine.playSfx('purr');
    const nextVal = !poem.isFavorite;
    onChangePoems((prev) => togglePoemFavoriteById(prev, poem.id));
    if (isSyncActive && user) {
      await togglePoemFavoriteInFirestore(poem.id, nextVal).catch(() => {});
    }
  };

  const handleDeletePoem = async (poemId: string) => {
    audioEngine.playSfx('pop');
    onChangePoems((prev) => deletePoemById(prev, poemId));
    if (isSyncActive && user) {
      await deletePoemInFirestore(poemId).catch(() => {});
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-10">
      {/* Editorial Section Header matching user's /poems reference */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div className="space-y-2.5">
          <div className="editorial-kicker">03 / Poems</div>
          <h1 className="font-display text-3xl sm:text-5xl font-normal tracking-tight text-[#1F1B18]">
            Some things deserve a page.
          </h1>
          <p className="text-sm sm:text-[15px] text-[#5C534D]">
            Love notes, midnight thoughts, and words we couldn&apos;t leave unsaid.
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleOpenCompose()}
          data-testid="poems-compose-btn"
          className="px-5 py-2.5 bg-[#26201C] hover:bg-[#3A312B] text-[#FAF7F2] text-xs font-medium rounded flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto transition-colors"
        >
          <Plus size={14} />
          <span>Write Poem</span>
        </button>
      </div>

      {/* Quiet Filter & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-6 border-b border-[#E2D8CF]">
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setMoodFilter('all')}
            className={`px-2.5 py-1.5 rounded text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              moodFilter === 'all'
                ? 'bg-[#26201C] text-[#FAF7F2]'
                : 'bg-[#FAF7F2] text-[#5C534D] border border-[#E2D8CF] hover:text-[#1F1B18]'
            }`}
          >
            All ({poems.length})
          </button>
          <button
            type="button"
            onClick={() => setFavoritesOnly((prev) => !prev)}
            className={`px-2.5 py-1.5 rounded text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 transition-colors ${
              favoritesOnly
                ? 'bg-[#7D3C46] text-white'
                : 'bg-[#FAF7F2] text-[#5C534D] border border-[#E2D8CF] hover:text-[#1F1B18]'
            }`}
          >
            <Heart size={12} className={favoritesOnly ? 'fill-current' : ''} />
            <span>Favorites</span>
          </button>
          {(Object.keys(POEM_MOOD_META) as PoemMood[]).map((mKey) => (
            <button
              key={mKey}
              type="button"
              onClick={() => setMoodFilter(mKey)}
              className={`px-2.5 py-1.5 rounded text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                moodFilter === mKey
                  ? 'bg-[#26201C] text-[#FAF7F2]'
                  : 'bg-[#FAF7F2] text-[#5C534D] border border-[#E2D8CF] hover:text-[#1F1B18]'
              }`}
            >
              {POEM_MOOD_META[mKey].label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-52 shrink-0">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8A8078]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search poems..."
            aria-label="Search poems"
            className="w-full editorial-input pl-8 pr-3 py-1.5 text-xs rounded"
          />
        </div>
      </div>

      {/* Inline Compose / Edit Sheet */}
      {isFormOpen && (
        <form
          onSubmit={handleSavePoem}
          className="editorial-card p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-[#E5DDD5] pb-3">
            <div className="flex items-center gap-2">
              <Feather size={16} className="text-[#7D3C46]" />
              <h2 className="font-display text-xl text-[#1F1B18]">
                {editingPoemId ? 'Revise Poem' : 'Write a New Page'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="text-xs font-medium text-[#6B615A] hover:text-[#1F1B18] cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="bg-[#F5EFEA] border border-[#E4DAD1] p-3.5 rounded flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <input
              type="text"
              value={inspireTheme}
              onChange={(e) => setInspireTheme(e.target.value)}
              placeholder="Optional theme prompt (e.g. rainy Sunday coffee, highway lights)..."
              className="flex-1 editorial-input px-3 py-2 text-xs rounded"
            />
            <button
              type="button"
              onClick={handleInspireWithGemini}
              disabled={isInspiring}
              className="px-4 py-2 rounded bg-[#7D3C46] hover:bg-[#662F38] disabled:opacity-50 text-white text-xs font-medium flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles size={13} />
              <span>{isInspiring ? 'Writing...' : 'Co-Write Stanza'}</span>
            </button>
          </div>
          {statusNote && <p className="text-xs text-[#7D3C46]">{statusNote}</p>}

          <div>
            <label htmlFor="poem-title-input" className="block text-xs font-medium text-[#5C534D] mb-1.5">
              Title
            </label>
            <input
              id="poem-title-input"
              type="text"
              required
              maxLength={120}
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              placeholder="e.g. The quiet kind"
              className="w-full editorial-input px-3.5 py-2.5 text-sm rounded font-display"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="poem-mood-select" className="block text-xs font-medium text-[#5C534D] mb-1.5">
                Atmosphere
              </label>
              <select
                id="poem-mood-select"
                value={draftMood}
                onChange={(e) => setDraftMood(e.target.value as PoemMood)}
                className="w-full editorial-input px-3 py-2 text-xs rounded"
              >
                {(Object.keys(POEM_MOOD_META) as PoemMood[]).map((mKey) => (
                  <option key={mKey} value={mKey}>
                    {POEM_MOOD_META[mKey].label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="poem-author-select" className="block text-xs font-medium text-[#5C534D] mb-1.5">
                Author
              </label>
              <select
                id="poem-author-select"
                value={draftAuthor}
                onChange={(e) => setDraftAuthor(e.target.value as PoemAuthor)}
                className="w-full editorial-input px-3 py-2 text-xs rounded"
              >
                <option value="Both">Both of Us</option>
                <option value="Mr. Slappy">Mr. Slappy</option>
                <option value="Mrs. Slappy">Mrs. Slappy</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="poem-body-input" className="block text-xs font-medium text-[#5C534D] mb-1.5">
              Verse &amp; Stanzas
            </label>
            <textarea
              id="poem-body-input"
              required
              rows={7}
              maxLength={4000}
              value={draftBody}
              onChange={(e) => setDraftBody(e.target.value)}
              placeholder="Write your lines here..."
              className="w-full editorial-input px-4 py-3 text-base font-display rounded leading-relaxed"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="px-4 py-2 text-xs font-medium text-[#6B615A] hover:text-[#1F1B18] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded bg-[#26201C] hover:bg-[#3A312B] text-[#FAF7F2] text-xs font-medium cursor-pointer"
            >
              {editingPoemId ? 'Save Changes' : 'Publish to Anthology'}
            </button>
          </div>
        </form>
      )}

      {/* Editorial Stacked Poem Cards matching image_0ee82c34.png */}
      {filteredPoems.length === 0 ? (
        <div className="editorial-card p-12 text-center space-y-4">
          <h2 className="font-display text-2xl text-[#1F1B18]">No matching pages</h2>
          <p className="text-sm text-[#6B615A] max-w-sm mx-auto">
            Try clearing your search filter or write a fresh love note for the collection.
          </p>
          <button
            type="button"
            onClick={() => handleOpenCompose()}
            className="px-5 py-2.5 bg-[#26201C] text-[#FAF7F2] text-xs font-medium rounded cursor-pointer"
          >
            Write First Page
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {filteredPoems.map((poem) => {
            const media = resolveEditorialPoemPhoto(poem.id, poem.mood);
            const stats = getPoemReadingStats(poem.body);
            const moodLabel = POEM_MOOD_META[poem.mood]?.label || 'Bed Peace';

            return (
              <article
                key={poem.id}
                className="editorial-card p-5 sm:p-8 space-y-6"
              >
                {/* Wide Romantic Header Photograph */}
                <div className="w-full aspect-[16/7] min-h-[190px] bg-[#E8DFD6] overflow-hidden">
                  <img
                    src={media.src}
                    alt={poem.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Verse Prose Body */}
                <div className="space-y-3.5 max-w-2xl">
                  <div className="editorial-kicker text-[10px]">
                    {media.kicker}
                  </div>
                  <h2 className="font-display text-2xl sm:text-[28px] font-normal text-[#1F1B18] leading-snug">
                    {poem.title}
                  </h2>
                  <p className="font-display text-base sm:text-[17px] text-[#3B332E] leading-[1.75] whitespace-pre-line">
                    {poem.body}
                  </p>
                </div>

                {/* Unboxed Signature & Action Footer */}
                <div className="pt-4 border-t border-[#EAE1D8] flex flex-wrap items-center justify-between gap-4 text-xs text-[#8A8078]">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[#4A423D]">{media.signature}</span>
                    <span aria-hidden="true">·</span>
                    <span>By {poem.author}</span>
                    <span aria-hidden="true">·</span>
                    <span>{moodLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-[11px]">
                      {stats.stanzas} {stats.stanzas === 1 ? 'stanza' : 'stanzas'}, {stats.words} words
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleFavorite(poem)}
                      aria-label={`Favorite poem "${poem.title}"`}
                      className={`p-2 rounded border transition-colors cursor-pointer ${
                        poem.isFavorite
                          ? 'border-[#7D3C46] bg-[#7D3C46]/10 text-[#7D3C46]'
                          : 'border-[#E2D8CF] text-[#6B615A] hover:text-[#1F1B18]'
                      }`}
                    >
                      <Heart size={14} className={poem.isFavorite ? 'fill-current' : ''} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenCompose(poem)}
                      aria-label={`Edit poem "${poem.title}"`}
                      className="p-2 rounded border border-[#E2D8CF] text-[#6B615A] hover:text-[#1F1B18] transition-colors cursor-pointer"
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePoem(poem.id)}
                      aria-label={`Delete poem "${poem.title}"`}
                      className="p-2 rounded border border-[#E2D8CF] text-[#6B615A] hover:text-[#7D3C46] transition-colors cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onTurnIntoMemory(poem)}
                      className="px-3 py-1.5 rounded border border-[#D8CEC4] bg-white hover:border-[#7D3C46] text-[#1F1B18] text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                    >
                      <Camera size={13} className="text-[#7D3C46]" />
                      <span>Save as Memory</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
