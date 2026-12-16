# Firestore Security Specification

## 1. Data Invariants
1. **Identity Integrity**: Every document in `/users/{userId}`, `/poems/{poemId}`, `/memories/{memoryId}`, `/dateSpots/{spotId}`, and `/gameScores/{scoreId}` belongs to an authenticated verified user (`request.auth.token.email_verified == true`) and its `ownerUid` (or `uid` on `/users/{userId}`) strictly equals `request.auth.uid`.
2. **No Shadow Fields**: Every collection validates required and allowed keys via `hasAll` + `hasOnly` in `isValid[Entity]()` helpers and restricts updates using `affectedKeys().hasOnly(...)`.
3. **Immutable Ownership & Creation Time**: Updates forbid modifying `ownerUid` or `createdAt` and enforce `updatedAt == request.time`.
4. **PII Isolation**: User documents containing `email` under `/users/{userId}` can only be read or written by the matching owner (`userId == request.auth.uid`). No blanket reads exist anywhere.
5. **Secure List Queries**: Every `allow list` rule evaluates `resource.data.ownerUid == request.auth.uid` (no delegation to client filters).
6. **Path Variable Hardening**: Single-document operations validate document IDs with `isValidId()` (`^[a-zA-Z0-9_-]+$`, `<= 128` chars).

## 2. The "Dirty Dozen" Payloads (Expected: `PERMISSION_DENIED`)
1. Unauthenticated write to `/poems/poem_1` (`request.auth == null`).
2. Unverified email user creating `/poems/poem_2` (`email_verified: false`).
3. Identity spoofing on create: creating `/poems/poem_3` with `ownerUid: "victim_uid"` while authenticated as `"attacker_uid"`.
4. Ghost/shadow field injection on create: `/poems/poem_4` containing `"isAdmin": true` or `"shadow": 1`.
5. Oversized resource poisoning ID: `/poems/${"x".repeat(200)}` (fails `isValidId`).
6. Oversized poem body (> 4000 chars) on `/poems/poem_5`.
7. Client-forged `createdAt` timestamp (not equal to `request.time`) on `/poems/poem_6`.
8. Ownership transfer attempt during update on `/poems/poem_1` (`ownerUid: "other_user"`).
9. Cross-user PII read/list on `/users/victim_uid` by `"attacker_uid"`.
10. Unscoped `list` query on `/poems` without `where('ownerUid', '==', auth.uid)`.
11. Invalid latitude (`lat: 199`) or oversized note on `/dateSpots/spot_1`.
12. Mutating an immutable `/gameScores/score_1` document via `update`.
