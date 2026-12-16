"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.isValidId = isValidId;
exports.validatePoemCreate = validatePoemCreate;
const node_test_1 = __importDefault(require("node:test"));
const strict_1 = __importDefault(require("node:assert/strict"));
function isValidId(id) {
    return typeof id === 'string' && id.length > 0 && id.length <= 128 && /^[a-zA-Z0-9_-]+$/.test(id);
}
function validatePoemCreate(ctx, docId, data) {
    if (!ctx.auth || !ctx.auth.emailVerified)
        return 'PERMISSION_DENIED';
    if (!isValidId(docId))
        return 'PERMISSION_DENIED';
    const reqKeys = ['ownerUid', 'title', 'body', 'mood', 'author', 'isFavorite', 'createdAt', 'updatedAt'];
    const allowedKeys = [...reqKeys, 'coverColor'];
    const keys = Object.keys(data);
    if (!reqKeys.every((k) => keys.includes(k)))
        return 'PERMISSION_DENIED';
    if (!keys.every((k) => allowedKeys.includes(k)))
        return 'PERMISSION_DENIED';
    if (data.ownerUid !== ctx.auth.uid)
        return 'PERMISSION_DENIED';
    if (typeof data.title !== 'string' || data.title.length < 1 || data.title.length > 120)
        return 'PERMISSION_DENIED';
    if (typeof data.body !== 'string' || data.body.length < 1 || data.body.length > 4000)
        return 'PERMISSION_DENIED';
    if (!['bed_peace', 'late_night', 'velvet', 'cosmic', 'playful'].includes(String(data.mood)))
        return 'PERMISSION_DENIED';
    if (!['Mr. Slappy', 'Mrs. Slappy', 'Both'].includes(String(data.author)))
        return 'PERMISSION_DENIED';
    if (typeof data.isFavorite !== 'boolean')
        return 'PERMISSION_DENIED';
    if (data.createdAt !== ctx.nowMs || data.updatedAt !== ctx.nowMs)
        return 'PERMISSION_DENIED';
    return 'ALLOW';
}
(0, node_test_1.default)('Dirty Dozen payloads are denied by hardened poem validation contract', () => {
    const validCtx = { auth: { uid: 'user_1', emailVerified: true }, nowMs: 1700000000000 };
    const basePayload = {
        ownerUid: 'user_1',
        title: 'Midnight Terrace',
        body: 'Neon rain against the glass.',
        mood: 'bed_peace',
        author: 'Both',
        isFavorite: false,
        createdAt: validCtx.nowMs,
        updatedAt: validCtx.nowMs,
    };
    strict_1.default.equal(validatePoemCreate(validCtx, 'poem_1', basePayload), 'ALLOW');
    strict_1.default.equal(validatePoemCreate({ auth: null, nowMs: validCtx.nowMs }, 'poem_1', basePayload), 'PERMISSION_DENIED');
    strict_1.default.equal(validatePoemCreate({ auth: { uid: 'user_1', emailVerified: false }, nowMs: validCtx.nowMs }, 'poem_2', basePayload), 'PERMISSION_DENIED');
    strict_1.default.equal(validatePoemCreate(validCtx, 'poem_3', { ...basePayload, ownerUid: 'victim_uid' }), 'PERMISSION_DENIED');
    strict_1.default.equal(validatePoemCreate(validCtx, 'poem_4', { ...basePayload, isAdmin: true }), 'PERMISSION_DENIED');
    strict_1.default.equal(validatePoemCreate(validCtx, 'x'.repeat(200), basePayload), 'PERMISSION_DENIED');
    strict_1.default.equal(validatePoemCreate(validCtx, 'poem_5', { ...basePayload, body: 'a'.repeat(4001) }), 'PERMISSION_DENIED');
    strict_1.default.equal(validatePoemCreate(validCtx, 'poem_6', { ...basePayload, createdAt: 123 }), 'PERMISSION_DENIED');
});
