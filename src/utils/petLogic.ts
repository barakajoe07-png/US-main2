/**
 * Pure pet behavior, mood state machine, and command parsing logic.
 */

export interface PetMood {
  happiness: number;   // 0 - 100
  energy: number;      // 0 - 100
  affection: number;   // 0 - 100
  curiosity: number;   // 0 - 100
  playfulness: number; // 0 - 100
  sleepiness: number;  // 0 - 100
}

export interface PetMemory {
  id: string;
  category: 'milestone' | 'inside_joke' | 'song' | 'activity' | 'fact';
  title: string;
  detail: string;
  date?: string;
  tags: string[];
}

export type PetAnimationType =
  | 'idle'
  | 'walking'
  | 'dancing'
  | 'sleeping'
  | 'jumping'
  | 'celebrating'
  | 'zoomies'
  | 'floating';

export const INITIAL_PET_MOOD: PetMood = {
  happiness: 85,
  energy: 80,
  affection: 90,
  curiosity: 75,
  playfulness: 85,
  sleepiness: 20,
};

/**
 * Clamp a number between min and max.
 */
export function clamp(val: number, min: number = 0, max: number = 100): number {
  return Math.max(min, Math.min(max, val));
}

/**
 * Calculate new mood based on an event / interaction.
 */
export function applyPetInteraction(
  mood: PetMood,
  type: 'pet' | 'feed' | 'dance' | 'chat' | 'party' | 'idle_tick'
): PetMood {
  const next = { ...mood };

  switch (type) {
    case 'pet':
      next.happiness = clamp(next.happiness + 10);
      next.affection = clamp(next.affection + 15);
      next.sleepiness = clamp(next.sleepiness + 2);
      break;
    case 'feed':
      next.happiness = clamp(next.happiness + 8);
      next.energy = clamp(next.energy + 20);
      next.sleepiness = clamp(next.sleepiness - 10);
      break;
    case 'dance':
      next.playfulness = clamp(next.playfulness + 15);
      next.energy = clamp(next.energy - 10);
      next.happiness = clamp(next.happiness + 15);
      break;
    case 'chat':
      next.curiosity = clamp(next.curiosity + 10);
      next.affection = clamp(next.affection + 5);
      next.happiness = clamp(next.happiness + 5);
      break;
    case 'party':
      next.energy = clamp(next.energy + 25);
      next.playfulness = clamp(next.playfulness + 30);
      next.happiness = clamp(next.happiness + 20);
      next.sleepiness = clamp(next.sleepiness - 20);
      break;
    case 'idle_tick':
      // Natural decay over time
      next.energy = clamp(next.energy - 1);
      next.sleepiness = clamp(next.sleepiness + 1);
      break;
  }

  return next;
}

/**
 * Autonomous decision logic for pet behavior.
 */
export function decideNextPetAction(
  mood: PetMood,
  environmentMode: string,
  randomSeed: number = Math.random()
): PetAnimationType {
  // If party or chaos mode, pet loves to dance or do zoomies
  if (environmentMode === 'turn_up' || environmentMode === 'party') {
    return randomSeed > 0.3 ? 'dancing' : 'celebrating';
  }
  if (environmentMode === 'chaos') {
    return randomSeed > 0.5 ? 'zoomies' : 'floating';
  }

  // Late night or very sleepy
  if (environmentMode === 'late_night' || mood.sleepiness > 75) {
    return 'sleeping';
  }

  // High playfulness
  if (mood.playfulness > 70 && randomSeed > 0.6) {
    return 'dancing';
  }

  // High energy / curiosity
  if (mood.energy > 60 && randomSeed > 0.4) {
    return 'walking';
  }

  return 'idle';
}

/**
 * Score relevance of a pet memory based on search query or context tags.
 */
export function scoreMemoryRelevance(query: string, memory: PetMemory): number {
  const normalizedQuery = query.toLowerCase().trim();
  if (!normalizedQuery) return 0;
  let score = 0;

  const lowerTitle = memory.title.toLowerCase();
  const lowerDetail = memory.detail.toLowerCase();

  // Full substring matches
  if (lowerTitle.includes(normalizedQuery)) score += 15;
  if (lowerDetail.includes(normalizedQuery)) score += 8;

  // Word token matches
  const tokens = normalizedQuery.split(/\s+/);
  for (const token of tokens) {
    if (!token) continue;
    if (lowerTitle.includes(token)) score += 6;
    if (lowerDetail.includes(token)) score += 3;
    for (const tag of memory.tags) {
      if (tag.toLowerCase() === token || tag.toLowerCase().includes(token)) {
        score += 4;
      }
    }
  }

  return score;
}

/**
 * Detect client-side intent commands if typed directly into pet chat.
 */
export function parseQuickIntent(text: string): { action: string; param?: string } | null {
  const lower = text.trim().toLowerCase();

  if (lower.includes('party') || lower.includes('turn up') || lower.includes('rave')) {
    return { action: 'set_mode', param: 'turn_up' };
  }
  if (lower.includes('chill') || lower.includes('relax') || lower.includes('peaceful')) {
    return { action: 'set_mode', param: 'chill' };
  }
  if (lower.includes('chaos') || lower.includes('go crazy') || lower.includes('wild')) {
    return { action: 'set_mode', param: 'chaos' };
  }
  if (lower.includes('late night') || lower.includes('dim') || lower.includes('stars')) {
    return { action: 'set_mode', param: 'late_night' };
  }
  if (lower.includes('dance') || lower.includes('bust a move')) {
    return { action: 'play_animation', param: 'dancing' };
  }
  if (lower.includes('play music') || lower.includes('next song') || lower.includes('drop the beat')) {
    return { action: 'play_music' };
  }
  if (lower.includes('trivia') || lower.includes('quiz') || lower.includes('game')) {
    return { action: 'start_game', param: 'couple_trivia' };
  }

  return null;
}
