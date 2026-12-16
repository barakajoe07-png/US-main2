"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = __importDefault(require("node:test"));
const strict_1 = __importDefault(require("node:assert/strict"));
const dateSpots_1 = require("./dateSpots");
(0, node_test_1.default)('createDateSpot validates coordinates and required text', () => {
    strict_1.default.equal((0, dateSpots_1.createDateSpot)({ title: '', note: 'Great view', category: 'stargaze', lat: 34, lng: -118 }), null);
    strict_1.default.equal((0, dateSpots_1.createDateSpot)({ title: 'Bad Coord', note: 'Out of bounds', category: 'stargaze', lat: 120, lng: -118 }), null);
    const created = (0, dateSpots_1.createDateSpot)({ title: ' Observatory Hill ', note: ' City skyline overlook ', category: 'stargaze', lat: 34.1184, lng: -118.3004 }, 'spot_obs');
    strict_1.default.ok(created);
    strict_1.default.equal(created.title, 'Observatory Hill');
    strict_1.default.equal(created.visited, false);
});
(0, node_test_1.default)('toggleDateSpotVisited, deleteDateSpotById, and filterDateSpots operate cleanly', () => {
    const toggled = (0, dateSpots_1.toggleDateSpotVisited)(dateSpots_1.DEFAULT_DATE_SPOTS, 'spot_pacific');
    strict_1.default.equal(toggled.find((s) => s.id === 'spot_pacific')?.visited, true);
    const stargaze = (0, dateSpots_1.filterDateSpots)(toggled, 'stargaze');
    strict_1.default.equal(stargaze.length, 1);
    const removed = (0, dateSpots_1.deleteDateSpotById)(toggled, 'spot_pacific');
    strict_1.default.equal(removed.length, dateSpots_1.DEFAULT_DATE_SPOTS.length - 1);
});
