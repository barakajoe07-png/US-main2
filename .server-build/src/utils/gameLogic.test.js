"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = __importDefault(require("node:test"));
const strict_1 = __importDefault(require("node:assert/strict"));
const gameLogic_1 = require("./gameLogic");
(0, node_test_1.default)('calculateQuizScore calculates 100% when all answers match', () => {
    const answers = {};
    for (const q of gameLogic_1.PRESET_TRIVIA) {
        answers[q.id] = q.correctIndex;
    }
    const result = (0, gameLogic_1.calculateQuizScore)(answers, gameLogic_1.PRESET_TRIVIA);
    strict_1.default.equal(result.score, gameLogic_1.PRESET_TRIVIA.length);
    strict_1.default.equal(result.percentage, 100);
    strict_1.default.equal(result.rating, 'Synchronized Soulmates');
});
(0, node_test_1.default)('calculateQuizScore handles partial scores', () => {
    const answers = {
        [gameLogic_1.PRESET_TRIVIA[0].id]: gameLogic_1.PRESET_TRIVIA[0].correctIndex, // 1 correct
        [gameLogic_1.PRESET_TRIVIA[1].id]: 999, // wrong
        [gameLogic_1.PRESET_TRIVIA[2].id]: 999, // wrong
        [gameLogic_1.PRESET_TRIVIA[3].id]: 999, // wrong
    };
    const result = (0, gameLogic_1.calculateQuizScore)(answers, gameLogic_1.PRESET_TRIVIA);
    strict_1.default.equal(result.score, 1);
    strict_1.default.equal(result.percentage, 25);
    strict_1.default.equal(result.rating, 'Playful Opposites (Chaotic Charm)');
});
(0, node_test_1.default)('getRandomChaosEvent returns a valid chaos event from presets', () => {
    const event = (0, gameLogic_1.getRandomChaosEvent)();
    strict_1.default.ok(gameLogic_1.PRESET_CHAOS_EVENTS.some((e) => e.id === event.id));
    strict_1.default.ok(event.durationSeconds > 0);
    strict_1.default.ok(event.name.length > 0);
});
(0, node_test_1.default)('getRandomChaosEvent avoids repeating currentEventId when options exist', () => {
    const currentId = 'zero_gravity';
    for (let i = 0; i < 5; i++) {
        const nextEvent = (0, gameLogic_1.getRandomChaosEvent)(currentId);
        strict_1.default.notEqual(nextEvent.id, currentId);
    }
});
