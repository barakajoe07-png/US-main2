import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_DATE_SPOTS,
  createDateSpot,
  deleteDateSpotById,
  filterDateSpots,
  toggleDateSpotVisited,
} from './dateSpots';

test('createDateSpot validates coordinates and required text', () => {
  assert.equal(
    createDateSpot({ title: '', note: 'Great view', category: 'stargaze', lat: 34, lng: -118 }),
    null
  );
  assert.equal(
    createDateSpot({ title: 'Bad Coord', note: 'Out of bounds', category: 'stargaze', lat: 120, lng: -118 }),
    null
  );
  const created = createDateSpot(
    { title: ' Observatory Hill ', note: ' City skyline overlook ', category: 'stargaze', lat: 34.1184, lng: -118.3004 },
    'spot_obs'
  );
  assert.ok(created);
  assert.equal(created.title, 'Observatory Hill');
  assert.equal(created.visited, false);
});

test('toggleDateSpotVisited, deleteDateSpotById, and filterDateSpots operate cleanly', () => {
  const toggled = toggleDateSpotVisited(DEFAULT_DATE_SPOTS, 'spot_pacific');
  assert.equal(toggled.find((s) => s.id === 'spot_pacific')?.visited, true);

  const stargaze = filterDateSpots(toggled, 'stargaze');
  assert.equal(stargaze.length, 1);

  const removed = deleteDateSpotById(toggled, 'spot_pacific');
  assert.equal(removed.length, DEFAULT_DATE_SPOTS.length - 1);
});
