export type BeatNoteKind = 'beat' | 'golden' | 'glitch';

export interface BeatNote {
  id: number;
  lane: 0 | 1 | 2 | 3;
  y: number; // 0 = top, 1 = bottom, hitZone ~ 0.84
  speed: number; // fraction of height per second
  kind: BeatNoteKind;
  resolved: boolean;
}

export interface BeatCatcherState {
  phase: 'title' | 'playing' | 'paused' | 'gameover';
  score: number;
  bestScore: number;
  combo: number;
  maxCombo: number;
  vitality: number; // 0..3 pips
  maxVitality: number;
  hits: number;
  misses: number;
  elapsedSec: number;
  spawnTimer: number;
  nextNoteId: number;
  hitstopSec: number;
  trauma: number;
  activeLaneFlash: [number, number, number, number];
  lastJudgeText: string;
  notes: BeatNote[];
}

export const HIT_LINE_Y = 0.84;
export const HIT_WINDOW = 0.095;
export const GREAT_WINDOW = 0.045;

export function createInitialBeatState(bestScore = 0, autostart = false): BeatCatcherState {
  return {
    phase: autostart ? 'playing' : 'title',
    score: 0,
    bestScore,
    combo: 0,
    maxCombo: 0,
    vitality: 3,
    maxVitality: 3,
    hits: 0,
    misses: 0,
    elapsedSec: 0,
    spawnTimer: 0.45,
    nextNoteId: 1,
    hitstopSec: 0,
    trauma: 0,
    activeLaneFlash: [0, 0, 0, 0],
    lastJudgeText: 'READY',
    notes: [],
  };
}

export function getDifficultyKnobs(elapsedSec: number): {
  noteSpeed: number;
  spawnInterval: number;
  glitchChance: number;
  goldenChance: number;
} {
  // Multi-knob ramp over 0..90s keeping first 10-15s approachable
  const progress = Math.min(1, elapsedSec / 90);
  return {
    noteSpeed: 0.34 + progress * 0.28,
    spawnInterval: Math.max(0.32, 0.78 - progress * 0.42),
    glitchChance: elapsedSec < 10 ? 0.06 : 0.12 + progress * 0.14,
    goldenChance: 0.14,
  };
}

export function stepBeatCatcher(
  state: BeatCatcherState,
  rawDt: number,
  rng: () => number = Math.random
): { state: BeatCatcherState; missedThisTick: number } {
  if (state.phase !== 'playing') {
    return { state, missedThisTick: 0 };
  }

  const dt = Math.min(Math.max(rawDt, 0), 0.05);
  let missedThisTick = 0;

  // Decay flash & trauma even during hitstop
  const nextFlash: [number, number, number, number] = [
    Math.max(0, state.activeLaneFlash[0] - dt * 4),
    Math.max(0, state.activeLaneFlash[1] - dt * 4),
    Math.max(0, state.activeLaneFlash[2] - dt * 4),
    Math.max(0, state.activeLaneFlash[3] - dt * 4),
  ];
  const nextTrauma = Math.max(0, state.trauma - dt * 2.2);

  if (state.hitstopSec > 0) {
    return {
      state: {
        ...state,
        hitstopSec: Math.max(0, state.hitstopSec - dt),
        trauma: nextTrauma,
        activeLaneFlash: nextFlash,
      },
      missedThisTick: 0,
    };
  }

  const nextElapsed = state.elapsedSec + dt;
  const knobs = getDifficultyKnobs(nextElapsed);

  let nextSpawnTimer = state.spawnTimer - dt;
  let nextId = state.nextNoteId;
  const notes = state.notes.map((n) => ({ ...n, y: n.y + n.speed * dt }));

  if (nextSpawnTimer <= 0) {
    const lane = Math.min(3, Math.floor(rng() * 4)) as 0 | 1 | 2 | 3;
    const roll = rng();
    const kind: BeatNoteKind =
      roll < knobs.glitchChance ? 'glitch' : roll < knobs.glitchChance + knobs.goldenChance ? 'golden' : 'beat';
    notes.push({
      id: nextId++,
      lane,
      y: -0.04,
      speed: knobs.noteSpeed,
      kind,
      resolved: false,
    });
    nextSpawnTimer = knobs.spawnInterval * (0.85 + rng() * 0.3);
  }

  let vitality = state.vitality;
  let combo = state.combo;
  let misses = state.misses;
  let lastJudgeText = state.lastJudgeText;
  let trauma = nextTrauma;

  const remainingNotes: BeatNote[] = [];
  for (const n of notes) {
    if (n.y > HIT_LINE_Y + HIT_WINDOW + 0.05) {
      if (n.kind !== 'glitch') {
        missedThisTick += 1;
        misses += 1;
        combo = 0;
        vitality = Math.max(0, vitality - 1);
        lastJudgeText = 'MISSED';
        trauma = Math.min(1, trauma + 0.45);
      }
      continue;
    }
    remainingNotes.push(n);
  }

  const phase = vitality <= 0 ? 'gameover' : 'playing';
  const bestScore = Math.max(state.bestScore, state.score);

  return {
    state: {
      ...state,
      phase,
      bestScore,
      combo,
      vitality,
      misses,
      elapsedSec: nextElapsed,
      spawnTimer: nextSpawnTimer,
      nextNoteId: nextId,
      trauma,
      activeLaneFlash: nextFlash,
      lastJudgeText,
      notes: remainingNotes,
    },
    missedThisTick,
  };
}

export function triggerLaneHit(
  state: BeatCatcherState,
  lane: 0 | 1 | 2 | 3
): { state: BeatCatcherState; outcome: 'perfect' | 'good' | 'glitch' | 'whiff' } {
  if (state.phase !== 'playing') {
    return { state, outcome: 'whiff' };
  }

  const nextFlash: [number, number, number, number] = [...state.activeLaneFlash] as [
    number,
    number,
    number,
    number,
  ];
  nextFlash[lane] = 1;

  // Find closest unresolved note in target lane within HIT_WINDOW
  let targetIdx = -1;
  let bestDist = Number.POSITIVE_INFINITY;
  for (let i = 0; i < state.notes.length; i++) {
    const n = state.notes[i];
    if (n.lane !== lane) continue;
    const dist = Math.abs(n.y - HIT_LINE_Y);
    if (dist <= HIT_WINDOW && dist < bestDist) {
      bestDist = dist;
      targetIdx = i;
    }
  }

  if (targetIdx === -1) {
    return {
      state: {
        ...state,
        combo: 0,
        activeLaneFlash: nextFlash,
        lastJudgeText: 'EARLY / WHIFF',
      },
      outcome: 'whiff',
    };
  }

  const hitNote = state.notes[targetIdx];
  const remainingNotes = state.notes.filter((_, idx) => idx !== targetIdx);

  if (hitNote.kind === 'glitch') {
    const nextVitality = Math.max(0, state.vitality - 1);
    return {
      state: {
        ...state,
        phase: nextVitality <= 0 ? 'gameover' : 'playing',
        combo: 0,
        misses: state.misses + 1,
        vitality: nextVitality,
        hitstopSec: 0.055,
        trauma: 0.75,
        activeLaneFlash: nextFlash,
        lastJudgeText: 'STATIC GLITCH!',
        notes: remainingNotes,
      },
      outcome: 'glitch',
    };
  }

  const isPerfect = bestDist <= GREAT_WINDOW;
  const nextCombo = state.combo + 1;
  const multiplier = 1 + Math.min(4, Math.floor(nextCombo / 5));
  const basePts = hitNote.kind === 'golden' ? 250 : isPerfect ? 120 : 75;
  const nextScore = state.score + basePts * multiplier;
  const nextBest = Math.max(state.bestScore, nextScore);
  const nextVitality =
    hitNote.kind === 'golden' ? Math.min(state.maxVitality, state.vitality + 1) : state.vitality;

  return {
    state: {
      ...state,
      score: nextScore,
      bestScore: nextBest,
      combo: nextCombo,
      maxCombo: Math.max(state.maxCombo, nextCombo),
      vitality: nextVitality,
      hits: state.hits + 1,
      hitstopSec: isPerfect || hitNote.kind === 'golden' ? 0.035 : 0,
      activeLaneFlash: nextFlash,
      lastJudgeText:
        hitNote.kind === 'golden'
          ? `GOLDEN +${basePts * multiplier}`
          : isPerfect
          ? `PERFECT +${basePts * multiplier}`
          : `GOOD +${basePts * multiplier}`,
      notes: remainingNotes,
    },
    outcome: isPerfect ? 'perfect' : 'good',
  };
}

export function calculateBeatAccuracy(hits: number, misses: number): number {
  const total = hits + misses;
  if (total <= 0) return 100;
  return Math.round((hits / total) * 100);
}
