import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HIT_LINE_Y,
  calculateBeatAccuracy,
  createInitialBeatState,
  getDifficultyKnobs,
  stepBeatCatcher,
  triggerLaneHit,
} from './beatCatcherGame';

test('createInitialBeatState respects autostart flag and initial vitality', () => {
  const titleState = createInitialBeatState(500, false);
  assert.equal(titleState.phase, 'title');
  assert.equal(titleState.bestScore, 500);
  assert.equal(titleState.vitality, 3);

  const playState = createInitialBeatState(500, true);
  assert.equal(playState.phase, 'playing');
});

test('getDifficultyKnobs ramps speed, spawn cadence, and glitch ratio cleanly', () => {
  const early = getDifficultyKnobs(2);
  const late = getDifficultyKnobs(85);
  assert.ok(late.noteSpeed > early.noteSpeed);
  assert.ok(late.spawnInterval < early.spawnInterval);
  assert.ok(late.glitchChance > early.glitchChance);
});

test('triggerLaneHit rewards perfect/golden notes and damages on glitch notes', () => {
  const base = {
    ...createInitialBeatState(0, true),
    notes: [
      { id: 1, lane: 0 as const, y: HIT_LINE_Y, speed: 0.4, kind: 'beat' as const, resolved: false },
      { id: 2, lane: 1 as const, y: HIT_LINE_Y, speed: 0.4, kind: 'glitch' as const, resolved: false },
    ],
  };

  const hitRes = triggerLaneHit(base, 0);
  assert.equal(hitRes.outcome, 'perfect');
  assert.equal(hitRes.state.score, 120);
  assert.equal(hitRes.state.combo, 1);

  const glitchRes = triggerLaneHit(hitRes.state, 1);
  assert.equal(glitchRes.outcome, 'glitch');
  assert.equal(glitchRes.state.vitality, 2);
  assert.equal(glitchRes.state.combo, 0);
});

test('stepBeatCatcher misses fallen beat notes and triggers gameover when vitality hits 0', () => {
  const aboutToLose = {
    ...createInitialBeatState(0, true),
    vitality: 1,
    notes: [{ id: 1, lane: 2 as const, y: 1.0, speed: 0.5, kind: 'beat' as const, resolved: false }],
  };
  const { state, missedThisTick } = stepBeatCatcher(aboutToLose, 0.03, () => 0.5);
  assert.equal(missedThisTick, 1);
  assert.equal(state.vitality, 0);
  assert.equal(state.phase, 'gameover');
  assert.equal(calculateBeatAccuracy(3, 1), 75);
});
