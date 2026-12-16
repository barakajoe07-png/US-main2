/**
 * Couple mini-games, activities framework, and scoring systems.
 */

export interface TriviaQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  funFact: string;
  category: 'music' | 'habits' | 'memories' | 'spicy';
}

export interface TruthOrDareItem {
  id: string;
  type: 'truth' | 'dare';
  text: string;
  intensity: 'chill' | 'spicy' | 'hilarious';
}

export interface ChaosEvent {
  id: string;
  name: string;
  tagline: string;
  description: string;
  durationSeconds: number;
  lightingPreset: string;
  audioEffect: string;
}

// -------------------------------------------------------------
// ACTIVITY 1: DJ WARS (Interactive Beat Match & Battle Game)
// -------------------------------------------------------------
export interface DJWarsRound {
  id: string;
  genreName: string;
  targetBpm: number;
  comboPrompt: string;
  sampleKey: string;
  slappyChallenger: 'Mr. Slappy' | 'Mrs. Slappy';
  quip: string;
}

export const DJ_WARS_ROUNDS: DJWarsRound[] = [
  {
    id: 'dj_r1',
    genreName: 'Bed Peace Soul Groove',
    targetBpm: 72,
    comboPrompt: 'Drop smooth 9th chords & acoustic guitar harmonics',
    sampleKey: 'R&B 90s Chords',
    slappyChallenger: 'Mrs. Slappy',
    quip: '"Let us see if you can hold down the smooth Bed Peace tempo without speeding up!"',
  },
  {
    id: 'dj_r2',
    genreName: 'Midnight Cyber Rave',
    targetBpm: 124,
    comboPrompt: 'Lock 4-on-the-floor kick & acid synth sweeps',
    sampleKey: 'Acid Pulse 303',
    slappyChallenger: 'Mr. Slappy',
    quip: '"Time to turn this loft into an underground warehouse rave. Match my energy!"',
  },
  {
    id: 'dj_r3',
    genreName: 'Quantum Glitch Funk',
    targetBpm: 110,
    comboPrompt: 'Syncopated snare rolls & vinyl scratches',
    sampleKey: 'Funky Breaks',
    slappyChallenger: 'Mrs. Slappy',
    quip: '"Scratch the vinyl right on the third downbeat. Don\'t drop the groove!"',
  },
];

// -------------------------------------------------------------
// ACTIVITY 2: WHO SAID THAT? (Couple Quote Attribution Quiz)
// -------------------------------------------------------------
export interface WhoSaidThatQuote {
  id: string;
  quote: string;
  context: string;
  speaker: 'Mr. Slappy' | 'Mrs. Slappy' | 'Both';
  dateStr: string;
  reactionNote: string;
}

export const WHO_SAID_THAT_QUOTES: WhoSaidThatQuote[] = [
  {
    id: 'wst_1',
    quote: '"I promise I’m only eating one single cookie from the munchies fridge."',
    context: 'At 1:45 AM while hovering by the fridge light.',
    speaker: 'Mrs. Slappy',
    dateStr: 'Last Friday Night',
    reactionNote: 'Plot twist: Five cookies vanished immediately.',
  },
  {
    id: 'wst_2',
    quote: '"My weed tolerance is legendary; I definitely won’t fall asleep during this movie."',
    context: 'Curled under the Bed Peace duvet 8 minutes before snoring.',
    speaker: 'Mr. Slappy',
    dateStr: 'Sunday Afternoon',
    reactionNote: 'He was fast asleep before the opening credits finished rolling!',
  },
  {
    id: 'wst_3',
    quote: '"If this song plays at 2 AM, grocery store aisles become an official dance floor."',
    context: 'Dancing between the cereal and ice cream aisles.',
    speaker: 'Both',
    dateStr: 'Road Trip Stop',
    reactionNote: 'Pixel confirmed this is certified couple canon.',
  },
  {
    id: 'wst_4',
    quote: '"Let’s skip the fancy dinner and just get street tacos and acoustic guitar jams."',
    context: 'Our anniversary evening on the sunset balcony.',
    speaker: 'Mrs. Slappy',
    dateStr: 'Balcony Sunset',
    reactionNote: 'The undisputed best anniversary choice ever made.',
  },
  {
    id: 'wst_5',
    quote: '"I swear Pixel is secretly running the DJ decks when we leave the loft."',
    context: 'Waking up to synthwave playing softly in the dark.',
    speaker: 'Mr. Slappy',
    dateStr: 'Yesterday Morning',
    reactionNote: 'Pixel purred with total innocence (and star eyes).',
  },
];

export const PRESET_CHAOS_EVENTS: ChaosEvent[] = [
  {
    id: 'zero_gravity',
    name: 'Zero Gravity Loft',
    tagline: 'Hold onto your drinks!',
    description: 'Furniture and the pet gently float upward into a cosmic violet field.',
    durationSeconds: 15,
    lightingPreset: 'cosmic_purple',
    audioEffect: 'space_whoosh',
  },
  {
    id: 'disco_fever',
    name: 'Flashback Disco Rave',
    tagline: 'Electric nightlife activated',
    description: 'A dazzling reflective disco mirror sparkles with neon lasers and rhythmic pulses.',
    durationSeconds: 18,
    lightingPreset: 'rave_magenta',
    audioEffect: 'disco_beat',
  },
  {
    id: 'underwater_neon',
    name: 'Bioluminescent Abyss',
    tagline: 'Deep chill vibes',
    description: 'The apartment plunges into a turquoise deep-sea glow with rising light bubbles.',
    durationSeconds: 20,
    lightingPreset: 'deep_cyan',
    audioEffect: 'underwater_ambient',
  },
  {
    id: 'gigantic_pet',
    name: 'Kaiju Pet Mode',
    tagline: 'Who gave the pet turbo snacks?!',
    description: 'Your chaotic roommate grows to gigantic proportions and stomps adorably.',
    durationSeconds: 16,
    lightingPreset: 'electric_gold',
    audioEffect: 'stomp_boom',
  },
  {
    id: 'retro_arcade',
    name: 'Cyber Synthwave Grid',
    tagline: 'Grid power 1984',
    description: 'Floor and walls light up in electric cyan and hot-pink wireframe neon.',
    durationSeconds: 20,
    lightingPreset: 'synthwave_pink',
    audioEffect: '8bit_powerup',
  },
];

export const PRESET_TRIVIA: TriviaQuestion[] = [
  {
    id: 't1',
    question: 'When we get late-night food after partying, what is our undisputed go-to order?',
    options: ['Street tacos with extra lime', 'Spicy ramen with soft egg', 'Crispy fries & double cheeseburgers', 'Loaded cheesy pizza slices'],
    correctIndex: 0,
    funFact: 'Tacos always win at 2:30 AM!',
    category: 'habits',
  },
  {
    id: 't2',
    question: 'Who is more likely to accidentally leave their playlist on repeat for 4 hours?',
    options: ['Him, completely zoned in', 'Her, singing every lyric', 'Both of us equally in our music zone', 'The AI pet hacking the speakers'],
    correctIndex: 2,
    funFact: 'Both of us share the exact same musical obsession.',
    category: 'music',
  },
  {
    id: 't3',
    question: 'What happens when we hear our favorite festival banger come on?',
    options: ['Immediate living room dance battle', 'Turn the volume to maximum 11', 'Pet starts bouncing on the couch', 'All of the above simultaneously'],
    correctIndex: 3,
    funFact: 'Living room dance floor is always open.',
    category: 'music',
  },
  {
    id: 't4',
    question: 'Where did our craziest road trip detour take us?',
    options: ['An abandoned vintage diner in the desert', 'A hidden scenic mountain cliffside', 'A random neon bowling alley in the rain', 'A beach bonfire with stargazing'],
    correctIndex: 3,
    funFact: 'Best unplanned night of our lives.',
    category: 'memories',
  },
];

export const PRESET_TRUTH_OR_DARE: TruthOrDareItem[] = [
  {
    id: 'tod1',
    type: 'truth',
    text: 'What was the exact moment on our first date that you realized you were totally hooked on me?',
    intensity: 'spicy',
  },
  {
    id: 'tod2',
    type: 'dare',
    text: 'Give your best 30-second dramatic slow-motion dance to whatever track is playing right now.',
    intensity: 'hilarious',
  },
  {
    id: 'tod3',
    type: 'truth',
    text: 'If we could spontaneously book flights right now to any party city in the world for 48 hours, where would we go?',
    intensity: 'chill',
  },
  {
    id: 'tod4',
    type: 'dare',
    text: 'Do a comedic impression of how the AI pet acts when it wants snacks, without breaking character for 15 seconds.',
    intensity: 'hilarious',
  },
  {
    id: 'tod5',
    type: 'truth',
    text: 'What is your favorite secret inside joke between us that no one else in our friend group understands?',
    intensity: 'chill',
  },
];

/**
 * Calculate compatibility / quiz score.
 */
export function calculateQuizScore(userAnswers: Record<string, number>, questions: TriviaQuestion[]): {
  score: number;
  total: number;
  percentage: number;
  rating: string;
} {
  let score = 0;
  for (const q of questions) {
    if (userAnswers[q.id] === q.correctIndex) {
      score += 1;
    }
  }
  const total = questions.length;
  const percentage = Math.round((score / Math.max(1, total)) * 100);

  let rating = 'Synchronized Soulmates';
  if (percentage < 50) {
    rating = 'Playful Opposites (Chaotic Charm)';
  } else if (percentage < 80) {
    rating = 'Dynamic Duo (High Frequency Harmony)';
  }

  return { score, total, percentage, rating };
}

/**
 * Pick a random chaos event different from current.
 */
export function getRandomChaosEvent(currentEventId?: string): ChaosEvent {
  const choices = PRESET_CHAOS_EVENTS.filter((e) => e.id !== currentEventId);
  const randomIndex = Math.floor(Math.random() * choices.length);
  return choices[randomIndex] || PRESET_CHAOS_EVENTS[0];
}
