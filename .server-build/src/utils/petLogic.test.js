"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = __importDefault(require("node:test"));
const strict_1 = __importDefault(require("node:assert/strict"));
const petLogic_1 = require("./petLogic");
(0, node_test_1.default)('clamp respects lower and upper bounds', () => {
    strict_1.default.equal((0, petLogic_1.clamp)(-10, 0, 100), 0);
    strict_1.default.equal((0, petLogic_1.clamp)(150, 0, 100), 100);
    strict_1.default.equal((0, petLogic_1.clamp)(50, 0, 100), 50);
});
(0, node_test_1.default)('pet interaction increases happiness and affection', () => {
    const initial = { ...petLogic_1.INITIAL_PET_MOOD, happiness: 50, affection: 50 };
    const updated = (0, petLogic_1.applyPetInteraction)(initial, 'pet');
    strict_1.default.equal(updated.happiness, 60);
    strict_1.default.equal(updated.affection, 65);
});
(0, node_test_1.default)('party interaction boosts energy and playfulness', () => {
    const initial = { ...petLogic_1.INITIAL_PET_MOOD, energy: 40, playfulness: 30 };
    const updated = (0, petLogic_1.applyPetInteraction)(initial, 'party');
    strict_1.default.equal(updated.energy, 65);
    strict_1.default.equal(updated.playfulness, 60);
});
(0, node_test_1.default)('decideNextPetAction routes properly in turn_up and late_night modes', () => {
    const mood = { ...petLogic_1.INITIAL_PET_MOOD, sleepiness: 10 };
    const actionParty = (0, petLogic_1.decideNextPetAction)(mood, 'turn_up', 0.8);
    strict_1.default.equal(actionParty, 'dancing');
    const actionNight = (0, petLogic_1.decideNextPetAction)(mood, 'late_night', 0.1);
    strict_1.default.equal(actionNight, 'sleeping');
    const actionChaos = (0, petLogic_1.decideNextPetAction)(mood, 'chaos', 0.9);
    strict_1.default.equal(actionChaos, 'zoomies');
});
(0, node_test_1.default)('scoreMemoryRelevance identifies matching words and tags', () => {
    const mem = {
        id: '1',
        category: 'milestone',
        title: 'First trip to Kyoto ramen shop',
        detail: 'We got lost in the rain and ate delicious noodles at 2am',
        tags: ['kyoto', 'ramen', 'trip', 'rain'],
    };
    const highMatch = (0, petLogic_1.scoreMemoryRelevance)('ramen trip', mem);
    strict_1.default.ok(highMatch >= 14);
    const lowMatch = (0, petLogic_1.scoreMemoryRelevance)('spacewalk', mem);
    strict_1.default.equal(lowMatch, 0);
});
(0, node_test_1.default)('parseQuickIntent correctly maps user messages to game/world triggers', () => {
    strict_1.default.deepEqual((0, petLogic_1.parseQuickIntent)('Turn up the music, let us party!'), {
        action: 'set_mode',
        param: 'turn_up',
    });
    strict_1.default.deepEqual((0, petLogic_1.parseQuickIntent)('Give me some couple trivia'), {
        action: 'start_game',
        param: 'couple_trivia',
    });
    strict_1.default.equal((0, petLogic_1.parseQuickIntent)('What is the weather outside?'), null);
});
