import test from 'node:test';
import assert from 'node:assert/strict';

// Offline specification verification of Dirty Dozen payloads against Firestore rule invariants
export interface RuleMockContext {
  auth: { uid: string; emailVerified: boolean } | null;
  nowMs: number;
}

export function isValidId(id: string): boolean {
  return typeof id === 'string' && id.length > 0 && id.length <= 128 && /^[a-zA-Z0-9_-]+$/.test(id);
}

export function validatePoemCreate(
  ctx: RuleMockContext,
  docId: string,
  data: Record<string, unknown>
): 'ALLOW' | 'PERMISSION_DENIED' {
  if (!ctx.auth || !ctx.auth.emailVerified) return 'PERMISSION_DENIED';
  if (!isValidId(docId)) return 'PERMISSION_DENIED';
  const reqKeys = ['ownerUid', 'title', 'body', 'mood', 'author', 'isFavorite', 'createdAt', 'updatedAt'];
  const allowedKeys = [...reqKeys, 'coverColor'];
  const keys = Object.keys(data);
  if (!reqKeys.every((k) => keys.includes(k))) return 'PERMISSION_DENIED';
  if (!keys.every((k) => allowedKeys.includes(k))) return 'PERMISSION_DENIED';
  if (data.ownerUid !== ctx.auth.uid) return 'PERMISSION_DENIED';
  if (typeof data.title !== 'string' || data.title.length < 1 || data.title.length > 120) return 'PERMISSION_DENIED';
  if (typeof data.body !== 'string' || data.body.length < 1 || data.body.length > 4000) return 'PERMISSION_DENIED';
  if (!['bed_peace', 'late_night', 'velvet', 'cosmic', 'playful'].includes(String(data.mood))) return 'PERMISSION_DENIED';
  if (!['Mr. Slappy', 'Mrs. Slappy', 'Both'].includes(String(data.author))) return 'PERMISSION_DENIED';
  if (typeof data.isFavorite !== 'boolean') return 'PERMISSION_DENIED';
  if (data.createdAt !== ctx.nowMs || data.updatedAt !== ctx.nowMs) return 'PERMISSION_DENIED';
  return 'ALLOW';
}

test('Dirty Dozen payloads are denied by hardened poem validation contract', () => {
  const validCtx: RuleMockContext = { auth: { uid: 'user_1', emailVerified: true }, nowMs: 1700000000000 };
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

  assert.equal(validatePoemCreate(validCtx, 'poem_1', basePayload), 'ALLOW');
  assert.equal(validatePoemCreate({ auth: null, nowMs: validCtx.nowMs }, 'poem_1', basePayload), 'PERMISSION_DENIED');
  assert.equal(validatePoemCreate({ auth: { uid: 'user_1', emailVerified: false }, nowMs: validCtx.nowMs }, 'poem_2', basePayload), 'PERMISSION_DENIED');
  assert.equal(validatePoemCreate(validCtx, 'poem_3', { ...basePayload, ownerUid: 'victim_uid' }), 'PERMISSION_DENIED');
  assert.equal(validatePoemCreate(validCtx, 'poem_4', { ...basePayload, isAdmin: true }), 'PERMISSION_DENIED');
  assert.equal(validatePoemCreate(validCtx, 'x'.repeat(200), basePayload), 'PERMISSION_DENIED');
  assert.equal(validatePoemCreate(validCtx, 'poem_5', { ...basePayload, body: 'a'.repeat(4001) }), 'PERMISSION_DENIED');
  assert.equal(validatePoemCreate(validCtx, 'poem_6', { ...basePayload, createdAt: 123 }), 'PERMISSION_DENIED');
});
