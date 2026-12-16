import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PRESET_TRIVIA,
  calculateQuizScore,
  getRandomChaosEvent,
  PRESET_CHAOS_EVENTS,
} from './gameLogic';

test('calculateQuizScore calculates 100% when all answers match', () => {
  const answers: Record<string, number> = {};
  for (const q of PRESET_TRIVIA) {
    answers[q.id] = q.correctIndex;
  }
  const result = calculateQuizScore(answers, PRESET_TRIVIA);
  assert.equal(result.score, PRESET_TRIVIA.length);
  assert.equal(result.percentage, 100);
  assert.equal(result.rating, 'Synchronized Soulmates');
});

test('calculateQuizScore handles partial scores', () => {
  const answers: Record<string, number> = {
    [PRESET_TRIVIA[0].id]: PRESET_TRIVIA[0].correctIndex, // 1 correct
    [PRESET_TRIVIA[1].id]: 999, // wrong
    [PRESET_TRIVIA[2].id]: 999, // wrong
    [PRESET_TRIVIA[3].id]: 999, // wrong
  };
  const result = calculateQuizScore(answers, PRESET_TRIVIA);
  assert.equal(result.score, 1);
  assert.equal(result.percentage, 25);
  assert.equal(result.rating, 'Playful Opposites (Chaotic Charm)');
});

test('getRandomChaosEvent returns a valid chaos event from presets', () => {
  const event = getRandomChaosEvent();
  assert.ok(PRESET_CHAOS_EVENTS.some((e) => e.id === event.id));
  assert.ok(event.durationSeconds > 0);
  assert.ok(event.name.length > 0);
});

test('getRandomChaosEvent avoids repeating currentEventId when options exist', () => {
  const currentId = 'zero_gravity';
  for (let i = 0; i < 5; i++) {
    const nextEvent = getRandomChaosEvent(currentId);
    assert.notEqual(nextEvent.id, currentId);
  }
});
