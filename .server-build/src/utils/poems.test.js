"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = __importDefault(require("node:test"));
const strict_1 = __importDefault(require("node:assert/strict"));
const poems_1 = require("./poems");
(0, node_test_1.default)('createPoemEntry trims values and rejects empty title or body', () => {
    strict_1.default.equal((0, poems_1.createPoemEntry)({ title: '  ', body: 'verse', mood: 'bed_peace', author: 'Both' }), null);
    strict_1.default.equal((0, poems_1.createPoemEntry)({ title: 'Title', body: '  ', mood: 'bed_peace', author: 'Both' }), null);
    const created = (0, poems_1.createPoemEntry)({ title: '  Neon Balcony ', body: ' Stars above us\nMusic below ', mood: 'cosmic', author: 'Mrs. Slappy' }, 'poem_test', 'Nov 18, 2026');
    strict_1.default.ok(created);
    strict_1.default.equal(created.title, 'Neon Balcony');
    strict_1.default.equal(created.coverColor, '#a855f7');
    strict_1.default.equal(created.isFavorite, false);
});
(0, node_test_1.default)('filterPoems filters by mood, search text, and favorites', () => {
    const onlyFavs = (0, poems_1.filterPoems)(poems_1.DEFAULT_POEMS, 'all', '', true);
    strict_1.default.equal(onlyFavs.length, 2);
    const cosmic = (0, poems_1.filterPoems)(poems_1.DEFAULT_POEMS, 'cosmic', 'joshua', false);
    strict_1.default.equal(cosmic.length, 1);
    strict_1.default.equal(cosmic[0].id, 'poem_joshua_sky');
});
(0, node_test_1.default)('togglePoemFavoriteById and deletePoemById update list immutably', () => {
    const toggled = (0, poems_1.togglePoemFavoriteById)(poems_1.DEFAULT_POEMS, 'poem_joshua_sky');
    strict_1.default.equal(toggled.find((p) => p.id === 'poem_joshua_sky')?.isFavorite, true);
    strict_1.default.equal(poems_1.DEFAULT_POEMS.find((p) => p.id === 'poem_joshua_sky')?.isFavorite, false);
    const removed = (0, poems_1.deletePoemById)(toggled, 'poem_joshua_sky');
    strict_1.default.equal(removed.length, poems_1.DEFAULT_POEMS.length - 1);
});
(0, node_test_1.default)('getPoemReadingStats counts lines, words, and stanzas accurately', () => {
    const stats = (0, poems_1.getPoemReadingStats)('Line one words\nLine two\n\nStanza two line one');
    strict_1.default.deepEqual(stats, { lines: 3, words: 9, stanzas: 2 });
});
(0, node_test_1.default)('normalizeStoredPoems handles invalid input gracefully', () => {
    const fallback = (0, poems_1.normalizeStoredPoems)(null);
    strict_1.default.equal(fallback.length, poems_1.DEFAULT_POEMS.length);
});
