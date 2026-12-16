import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_PET_MOOD,
  applyPetInteraction,
  decideNextPetAction,
  scoreMemoryRelevance,
  parseQuickIntent,
  clamp,
} from './petLogic';

test('clamp respects lower and upper bounds', () => {
  assert.equal(clamp(-10, 0, 100), 0);
  assert.equal(clamp(150, 0, 100), 100);
  assert.equal(clamp(50, 0, 100), 50);
});

test('pet interaction increases happiness and affection', () => {
  const initial = { ...INITIAL_PET_MOOD, happiness: 50, affection: 50 };
  const updated = applyPetInteraction(initial, 'pet');
  assert.equal(updated.happiness, 60);
  assert.equal(updated.affection, 65);
});

test('party interaction boosts energy and playfulness', () => {
  const initial = { ...INITIAL_PET_MOOD, energy: 40, playfulness: 30 };
  const updated = applyPetInteraction(initial, 'party');
  assert.equal(updated.energy, 65);
  assert.equal(updated.playfulness, 60);
});

test('decideNextPetAction routes properly in turn_up and late_night modes', () => {
  const mood = { ...INITIAL_PET_MOOD, sleepiness: 10 };
  const actionParty = decideNextPetAction(mood, 'turn_up', 0.8);
  assert.equal(actionParty, 'dancing');

  const actionNight = decideNextPetAction(mood, 'late_night', 0.1);
  assert.equal(actionNight, 'sleeping');

  const actionChaos = decideNextPetAction(mood, 'chaos', 0.9);
  assert.equal(actionChaos, 'zoomies');
});

test('scoreMemoryRelevance identifies matching words and tags', () => {
  const mem = {
    id: '1',
    category: 'milestone' as const,
    title: 'First trip to Kyoto ramen shop',
    detail: 'We got lost in the rain and ate delicious noodles at 2am',
    tags: ['kyoto', 'ramen', 'trip', 'rain'],
  };

  const highMatch = scoreMemoryRelevance('ramen trip', mem);
  assert.ok(highMatch >= 14);

  const lowMatch = scoreMemoryRelevance('spacewalk', mem);
  assert.equal(lowMatch, 0);
});

test('parseQuickIntent correctly maps user messages to game/world triggers', () => {
  assert.deepEqual(parseQuickIntent('Turn up the music, let us party!'), {
    action: 'set_mode',
    param: 'turn_up',
  });
  assert.deepEqual(parseQuickIntent('Give me some couple trivia'), {
    action: 'start_game',
    param: 'couple_trivia',
  });
  assert.equal(parseQuickIntent('What is the weather outside?'), null);
});
