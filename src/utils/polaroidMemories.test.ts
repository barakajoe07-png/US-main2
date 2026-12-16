import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_POLAROID_MEMORIES,
  MAX_COMMENT_LENGTH,
  POLAROID_FILTERS,
  normalizeStoredMemories,
  addCommentToMemory,
  deleteCommentFromMemory,
  deleteMemoryById,
  getPolaroidFilterPreset,
  cycleMemoryFilter,
} from './polaroidMemories';

test('normalizeStoredMemories falls back to defaults on null/non-array and preserves empty array', () => {
  const fromNull = normalizeStoredMemories(null);
  assert.equal(fromNull.length, DEFAULT_POLAROID_MEMORIES.length);
  assert.deepEqual(fromNull[0].comments, []);
  assert.equal(fromNull[0].filter, 'original');

  const fromEmpty = normalizeStoredMemories([]);
  assert.equal(fromEmpty.length, 0);
});

test('normalizeStoredMemories migrates legacy memories missing comments array or invalid filter', () => {
  const legacy = [
    {
      ...DEFAULT_POLAROID_MEMORIES[0],
      comments: undefined,
      filter: 'unknown_preset',
    },
    {
      ...DEFAULT_POLAROID_MEMORIES[1],
      filter: 'sepia',
    },
  ];
  const normalized = normalizeStoredMemories(legacy);
  assert.equal(normalized.length, 2);
  assert.deepEqual(normalized[0].comments, []);
  assert.equal(normalized[0].filter, 'original');
  assert.equal(normalized[1].filter, 'sepia');
});

test('addCommentToMemory appends trimmed comment only to target memory', () => {
  const initial = normalizeStoredMemories(null);
  const { memories, added } = addCommentToMemory(
    initial,
    'pol_1',
    '  Late night cookie crew!  ',
    'Nov 18',
    'cmt_test_1'
  );

  assert.ok(added);
  assert.equal(added.text, 'Late night cookie crew!');
  assert.equal(added.createdAt, 'Nov 18');
  assert.equal(memories[0].comments?.length, 1);
  assert.equal(memories[0].comments?.[0].text, 'Late night cookie crew!');
  assert.equal(memories[1].comments?.length, 0);
});

test('addCommentToMemory ignores blank/whitespace comments and clamps long text', () => {
  const initial = normalizeStoredMemories(null);
  const emptyRes = addCommentToMemory(initial, 'pol_1', '    ');
  assert.equal(emptyRes.added, null);
  assert.equal(emptyRes.memories[0].comments?.length, 0);

  const longText = 'x'.repeat(MAX_COMMENT_LENGTH + 30);
  const longRes = addCommentToMemory(initial, 'pol_2', longText, 'Now', 'cmt_long');
  assert.ok(longRes.added);
  assert.equal(longRes.added.text.length, MAX_COMMENT_LENGTH);
});

test('deleteCommentFromMemory removes only the matching comment from the target memory', () => {
  const initial = normalizeStoredMemories(null);
  const r1 = addCommentToMemory(initial, 'pol_1', 'First caption', 'Now', 'c1');
  const r2 = addCommentToMemory(r1.memories, 'pol_1', 'Second note', 'Now', 'c2');
  const afterDelete = deleteCommentFromMemory(r2.memories, 'pol_1', 'c1');

  assert.equal(afterDelete[0].comments?.length, 1);
  assert.equal(afterDelete[0].comments?.[0].id, 'c2');
});

test('deleteMemoryById removes target memory and keeps currentIndex in bounds', () => {
  const initial = normalizeStoredMemories(null);

  // Deleting an item before currentIndex shifts index back by 1
  const res1 = deleteMemoryById(initial, 'pol_1', 2);
  assert.equal(res1.memories.length, initial.length - 1);
  assert.equal(res1.removed?.id, 'pol_1');
  assert.equal(res1.nextIndex, 1);

  // Deleting the last item while selected clamps nextIndex to new last item
  const lastId = res1.memories[res1.memories.length - 1].id;
  const res2 = deleteMemoryById(res1.memories, lastId, res1.memories.length - 1);
  assert.equal(res2.nextIndex, res2.memories.length - 1);

  // Deleting the only remaining item resets nextIndex to 0
  const single = [initial[0]];
  const resEmpty = deleteMemoryById(single, single[0].id, 0);
  assert.equal(resEmpty.memories.length, 0);
  assert.equal(resEmpty.nextIndex, 0);
});

test('getPolaroidFilterPreset returns matching preset or falls back to Original', () => {
  assert.equal(getPolaroidFilterPreset(undefined).id, 'original');
  assert.equal(getPolaroidFilterPreset('invalid').id, 'original');
  assert.equal(getPolaroidFilterPreset('bw').label, 'Black & White');
  assert.match(getPolaroidFilterPreset('sepia').cssFilter, /sepia/);
});

test('cycleMemoryFilter cycles through all filter presets and wraps back to Original', () => {
  let state = normalizeStoredMemories(null);
  const expectedOrder = ['vintage', 'bw', 'sepia', 'neon', 'original'];

  for (const expectedId of expectedOrder) {
    const res = cycleMemoryFilter(state, 'pol_1');
    assert.equal(res.nextFilter.id, expectedId);
    assert.equal(res.memories[0].filter, expectedId);
    assert.equal(res.memories[1].filter, 'original');
    state = res.memories;
  }

  assert.equal(expectedOrder.length, POLAROID_FILTERS.length);
});
