"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = __importDefault(require("node:test"));
const strict_1 = __importDefault(require("node:assert/strict"));
const polaroidMemories_1 = require("./polaroidMemories");
(0, node_test_1.default)('normalizeStoredMemories falls back to defaults on null/non-array and preserves empty array', () => {
    const fromNull = (0, polaroidMemories_1.normalizeStoredMemories)(null);
    strict_1.default.equal(fromNull.length, polaroidMemories_1.DEFAULT_POLAROID_MEMORIES.length);
    strict_1.default.deepEqual(fromNull[0].comments, []);
    strict_1.default.equal(fromNull[0].filter, 'original');
    const fromEmpty = (0, polaroidMemories_1.normalizeStoredMemories)([]);
    strict_1.default.equal(fromEmpty.length, 0);
});
(0, node_test_1.default)('normalizeStoredMemories migrates legacy memories missing comments array or invalid filter', () => {
    const legacy = [
        {
            ...polaroidMemories_1.DEFAULT_POLAROID_MEMORIES[0],
            comments: undefined,
            filter: 'unknown_preset',
        },
        {
            ...polaroidMemories_1.DEFAULT_POLAROID_MEMORIES[1],
            filter: 'sepia',
        },
    ];
    const normalized = (0, polaroidMemories_1.normalizeStoredMemories)(legacy);
    strict_1.default.equal(normalized.length, 2);
    strict_1.default.deepEqual(normalized[0].comments, []);
    strict_1.default.equal(normalized[0].filter, 'original');
    strict_1.default.equal(normalized[1].filter, 'sepia');
});
(0, node_test_1.default)('addCommentToMemory appends trimmed comment only to target memory', () => {
    const initial = (0, polaroidMemories_1.normalizeStoredMemories)(null);
    const { memories, added } = (0, polaroidMemories_1.addCommentToMemory)(initial, 'pol_1', '  Late night cookie crew!  ', 'Nov 18', 'cmt_test_1');
    strict_1.default.ok(added);
    strict_1.default.equal(added.text, 'Late night cookie crew!');
    strict_1.default.equal(added.createdAt, 'Nov 18');
    strict_1.default.equal(memories[0].comments?.length, 1);
    strict_1.default.equal(memories[0].comments?.[0].text, 'Late night cookie crew!');
    strict_1.default.equal(memories[1].comments?.length, 0);
});
(0, node_test_1.default)('addCommentToMemory ignores blank/whitespace comments and clamps long text', () => {
    const initial = (0, polaroidMemories_1.normalizeStoredMemories)(null);
    const emptyRes = (0, polaroidMemories_1.addCommentToMemory)(initial, 'pol_1', '    ');
    strict_1.default.equal(emptyRes.added, null);
    strict_1.default.equal(emptyRes.memories[0].comments?.length, 0);
    const longText = 'x'.repeat(polaroidMemories_1.MAX_COMMENT_LENGTH + 30);
    const longRes = (0, polaroidMemories_1.addCommentToMemory)(initial, 'pol_2', longText, 'Now', 'cmt_long');
    strict_1.default.ok(longRes.added);
    strict_1.default.equal(longRes.added.text.length, polaroidMemories_1.MAX_COMMENT_LENGTH);
});
(0, node_test_1.default)('deleteCommentFromMemory removes only the matching comment from the target memory', () => {
    const initial = (0, polaroidMemories_1.normalizeStoredMemories)(null);
    const r1 = (0, polaroidMemories_1.addCommentToMemory)(initial, 'pol_1', 'First caption', 'Now', 'c1');
    const r2 = (0, polaroidMemories_1.addCommentToMemory)(r1.memories, 'pol_1', 'Second note', 'Now', 'c2');
    const afterDelete = (0, polaroidMemories_1.deleteCommentFromMemory)(r2.memories, 'pol_1', 'c1');
    strict_1.default.equal(afterDelete[0].comments?.length, 1);
    strict_1.default.equal(afterDelete[0].comments?.[0].id, 'c2');
});
(0, node_test_1.default)('deleteMemoryById removes target memory and keeps currentIndex in bounds', () => {
    const initial = (0, polaroidMemories_1.normalizeStoredMemories)(null);
    // Deleting an item before currentIndex shifts index back by 1
    const res1 = (0, polaroidMemories_1.deleteMemoryById)(initial, 'pol_1', 2);
    strict_1.default.equal(res1.memories.length, initial.length - 1);
    strict_1.default.equal(res1.removed?.id, 'pol_1');
    strict_1.default.equal(res1.nextIndex, 1);
    // Deleting the last item while selected clamps nextIndex to new last item
    const lastId = res1.memories[res1.memories.length - 1].id;
    const res2 = (0, polaroidMemories_1.deleteMemoryById)(res1.memories, lastId, res1.memories.length - 1);
    strict_1.default.equal(res2.nextIndex, res2.memories.length - 1);
    // Deleting the only remaining item resets nextIndex to 0
    const single = [initial[0]];
    const resEmpty = (0, polaroidMemories_1.deleteMemoryById)(single, single[0].id, 0);
    strict_1.default.equal(resEmpty.memories.length, 0);
    strict_1.default.equal(resEmpty.nextIndex, 0);
});
(0, node_test_1.default)('getPolaroidFilterPreset returns matching preset or falls back to Original', () => {
    strict_1.default.equal((0, polaroidMemories_1.getPolaroidFilterPreset)(undefined).id, 'original');
    strict_1.default.equal((0, polaroidMemories_1.getPolaroidFilterPreset)('invalid').id, 'original');
    strict_1.default.equal((0, polaroidMemories_1.getPolaroidFilterPreset)('bw').label, 'Black & White');
    strict_1.default.match((0, polaroidMemories_1.getPolaroidFilterPreset)('sepia').cssFilter, /sepia/);
});
(0, node_test_1.default)('cycleMemoryFilter cycles through all filter presets and wraps back to Original', () => {
    let state = (0, polaroidMemories_1.normalizeStoredMemories)(null);
    const expectedOrder = ['vintage', 'bw', 'sepia', 'neon', 'original'];
    for (const expectedId of expectedOrder) {
        const res = (0, polaroidMemories_1.cycleMemoryFilter)(state, 'pol_1');
        strict_1.default.equal(res.nextFilter.id, expectedId);
        strict_1.default.equal(res.memories[0].filter, expectedId);
        strict_1.default.equal(res.memories[1].filter, 'original');
        state = res.memories;
    }
    strict_1.default.equal(expectedOrder.length, polaroidMemories_1.POLAROID_FILTERS.length);
});
