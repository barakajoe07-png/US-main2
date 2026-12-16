"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = __importDefault(require("node:test"));
const strict_1 = __importDefault(require("node:assert/strict"));
const beatCatcherGame_1 = require("./beatCatcherGame");
(0, node_test_1.default)('createInitialBeatState respects autostart flag and initial vitality', () => {
    const titleState = (0, beatCatcherGame_1.createInitialBeatState)(500, false);
    strict_1.default.equal(titleState.phase, 'title');
    strict_1.default.equal(titleState.bestScore, 500);
    strict_1.default.equal(titleState.vitality, 3);
    const playState = (0, beatCatcherGame_1.createInitialBeatState)(500, true);
    strict_1.default.equal(playState.phase, 'playing');
});
(0, node_test_1.default)('getDifficultyKnobs ramps speed, spawn cadence, and glitch ratio cleanly', () => {
    const early = (0, beatCatcherGame_1.getDifficultyKnobs)(2);
    const late = (0, beatCatcherGame_1.getDifficultyKnobs)(85);
    strict_1.default.ok(late.noteSpeed > early.noteSpeed);
    strict_1.default.ok(late.spawnInterval < early.spawnInterval);
    strict_1.default.ok(late.glitchChance > early.glitchChance);
});
(0, node_test_1.default)('triggerLaneHit rewards perfect/golden notes and damages on glitch notes', () => {
    const base = {
        ...(0, beatCatcherGame_1.createInitialBeatState)(0, true),
        notes: [
            { id: 1, lane: 0, y: beatCatcherGame_1.HIT_LINE_Y, speed: 0.4, kind: 'beat', resolved: false },
            { id: 2, lane: 1, y: beatCatcherGame_1.HIT_LINE_Y, speed: 0.4, kind: 'glitch', resolved: false },
        ],
    };
    const hitRes = (0, beatCatcherGame_1.triggerLaneHit)(base, 0);
    strict_1.default.equal(hitRes.outcome, 'perfect');
    strict_1.default.equal(hitRes.state.score, 120);
    strict_1.default.equal(hitRes.state.combo, 1);
    const glitchRes = (0, beatCatcherGame_1.triggerLaneHit)(hitRes.state, 1);
    strict_1.default.equal(glitchRes.outcome, 'glitch');
    strict_1.default.equal(glitchRes.state.vitality, 2);
    strict_1.default.equal(glitchRes.state.combo, 0);
});
(0, node_test_1.default)('stepBeatCatcher misses fallen beat notes and triggers gameover when vitality hits 0', () => {
    const aboutToLose = {
        ...(0, beatCatcherGame_1.createInitialBeatState)(0, true),
        vitality: 1,
        notes: [{ id: 1, lane: 2, y: 1.0, speed: 0.5, kind: 'beat', resolved: false }],
    };
    const { state, missedThisTick } = (0, beatCatcherGame_1.stepBeatCatcher)(aboutToLose, 0.03, () => 0.5);
    strict_1.default.equal(missedThisTick, 1);
    strict_1.default.equal(state.vitality, 0);
    strict_1.default.equal(state.phase, 'gameover');
    strict_1.default.equal((0, beatCatcherGame_1.calculateBeatAccuracy)(3, 1), 75);
});
