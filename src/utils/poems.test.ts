import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_POEMS,
  createPoemEntry,
  deletePoemById,
  filterPoems,
  getPoemReadingStats,
  normalizeStoredPoems,
  togglePoemFavoriteById,
} from './poems';

test('createPoemEntry trims values and rejects empty title or body', () => {
  assert.equal(createPoemEntry({ title: '  ', body: 'verse', mood: 'bed_peace', author: 'Both' }), null);
  assert.equal(createPoemEntry({ title: 'Title', body: '  ', mood: 'bed_peace', author: 'Both' }), null);

  const created = createPoemEntry(
    { title: '  Neon Balcony ', body: ' Stars above us\nMusic below ', mood: 'cosmic', author: 'Mrs. Slappy' },
    'poem_test',
    'Nov 18, 2026'
  );
  assert.ok(created);
  assert.equal(created.title, 'Neon Balcony');
  assert.equal(created.coverColor, '#a855f7');
  assert.equal(created.isFavorite, false);
});

test('filterPoems filters by mood, search text, and favorites', () => {
  const onlyFavs = filterPoems(DEFAULT_POEMS, 'all', '', true);
  assert.equal(onlyFavs.length, 2);

  const cosmic = filterPoems(DEFAULT_POEMS, 'cosmic', 'joshua', false);
  assert.equal(cosmic.length, 1);
  assert.equal(cosmic[0].id, 'poem_joshua_sky');
});

test('togglePoemFavoriteById and deletePoemById update list immutably', () => {
  const toggled = togglePoemFavoriteById(DEFAULT_POEMS, 'poem_joshua_sky');
  assert.equal(toggled.find((p) => p.id === 'poem_joshua_sky')?.isFavorite, true);
  assert.equal(DEFAULT_POEMS.find((p) => p.id === 'poem_joshua_sky')?.isFavorite, false);

  const removed = deletePoemById(toggled, 'poem_joshua_sky');
  assert.equal(removed.length, DEFAULT_POEMS.length - 1);
});

test('getPoemReadingStats counts lines, words, and stanzas accurately', () => {
  const stats = getPoemReadingStats('Line one words\nLine two\n\nStanza two line one');
  assert.deepEqual(stats, { lines: 3, words: 9, stanzas: 2 });
});

test('normalizeStoredPoems handles invalid input gracefully', () => {
  const fallback = normalizeStoredPoems(null);
  assert.equal(fallback.length, DEFAULT_POEMS.length);
});
