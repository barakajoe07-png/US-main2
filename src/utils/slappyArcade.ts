export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface WhoSaidThatQuestion {
  id: string;
  quote: string;
  attributedTo: 'Mr. Slappy' | 'Mrs. Slappy' | 'Both';
  context: string;
}

export interface TruthOrDareCard {
  id: string;
  type: 'truth' | 'dare';
  text: string;
  intensity: 'playful' | 'spicy' | 'hilarious';
}

export interface RandomizerItem {
  id: string;
  category: 'DATE IDEA' | 'SONG CHALLENGE' | 'PLAYFUL DARE' | 'QUESTION' | 'MIDNIGHT RECIPE';
  title: string;
  description: string;
  vibeTag: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'quiz_1',
    question: 'What is Mr. Slappy’s emergency comfort meal after a crazy day?',
    options: ['Truffle burger with extra fries', 'Spicy hot pot with 2 sweet soy milks', 'Instant ramen with egg and chili crisp', 'Takeout sushi in bed'],
    correctIndex: 0,
    explanation: 'Correct! Truffle burgers at 2 AM are an undisputed family heirloom.',
  },
  {
    id: 'quiz_2',
    question: 'How long does Mrs. Slappy actually take when she says “leaving in 5 minutes”?',
    options: ['Exactly 5 minutes (she is punctual)', '15 minutes', '42 minutes with 2 outfit changes', 'Time is a flat circle, nobody knows'],
    correctIndex: 2,
    explanation: '42 minutes minimum, plus a 10-minute search for sunglasses already on her head!',
  },
  {
    id: 'quiz_3',
    question: 'What happens if you try to skip a song while driving along the coast?',
    options: ['Nothing, it skips cleanly', 'The passenger gets immediate veto power and auxiliary cord ownership', 'Emergency stop on the shoulder', 'Silence for the rest of the highway'],
    correctIndex: 1,
    explanation: 'Aux cord sovereignty is legally protected by the 2026 Road Trip Treaty!',
  },
  {
    id: 'quiz_4',
    question: 'Where did we stay awake all night watching shooting stars on the truck tailgate?',
    options: ['Malibu Beach', 'Joshua Tree', 'Big Sur Overlook', 'Grand Canyon'],
    correctIndex: 1,
    explanation: 'Joshua Tree! Surrounded by wool blankets and ambient synth pads.',
  },
];

export const WHO_SAID_THAT_QUESTIONS: WhoSaidThatQuestion[] = [
  {
    id: 'wst_1',
    quote: '“I’m not asleep, I’m just inspecting the inside of my eyelids while you explain the plot.”',
    attributedTo: 'Mr. Slappy',
    context: 'Movie night 22 minutes into an epic film',
  },
  {
    id: 'wst_2',
    quote: '“I don’t want food, but if you order fries and don’t give me the crispy ones, our relationship is under federal audit.”',
    attributedTo: 'Mrs. Slappy',
    context: 'At the drive-thru window at 1:15 AM',
  },
  {
    id: 'wst_3',
    quote: '“Let’s just stay in this warm blanket fort until society figures out whatever it’s doing out there.”',
    attributedTo: 'Both',
    context: 'Rainy Sunday morning with no alarms',
  },
  {
    id: 'wst_4',
    quote: '“Level 5 Reaper hot pot is not that spicy, watch me.”',
    attributedTo: 'Mr. Slappy',
    context: 'Before drinking two pitchers of soy milk in tears',
  },
  {
    id: 'wst_5',
    quote: '“I am 99% sweet and reasonable, and 1% completely prepared to steal your oversized hoodie forever.”',
    attributedTo: 'Mrs. Slappy',
    context: 'Heading out for Sunday iced matcha',
  },
];

export const TRUTH_OR_DARE_CARDS: TruthOrDareCard[] = [
  {
    id: 'tod_1',
    type: 'truth',
    text: 'What was your absolute first thought the first time we ever made eye contact?',
    intensity: 'spicy',
  },
  {
    id: 'tod_2',
    type: 'dare',
    text: 'Do your best high-fashion catwalk across the room to whatever track is playing right now.',
    intensity: 'hilarious',
  },
  {
    id: 'tod_3',
    type: 'truth',
    text: 'What is one habit of mine that secretly makes you smile every single day?',
    intensity: 'playful',
  },
  {
    id: 'tod_4',
    type: 'dare',
    text: 'Give your partner a 60-second unprompted head scratch or shoulder massage right now.',
    intensity: 'playful',
  },
  {
    id: 'tod_5',
    type: 'truth',
    text: 'If we could teleport to any city on earth for dinner tonight, where are we going and what are we eating?',
    intensity: 'playful',
  },
  {
    id: 'tod_6',
    type: 'dare',
    text: 'Sing the chorus of the currently playing track into an imaginary microphone with 100% drama.',
    intensity: 'hilarious',
  },
];

export const RANDOMIZER_ITEMS: RandomizerItem[] = [
  {
    id: 'rnd_1',
    category: 'DATE IDEA',
    title: 'Midnight Convenience Store Mystery Tour',
    description: 'Drive to a convenience store in pajamas, buy exactly one drink and one mystery snack for each other, and review them like food critics in the car.',
    vibeTag: '99% UNSERIOUS',
  },
  {
    id: 'rnd_2',
    category: 'SONG CHALLENGE',
    title: 'The 3-Song Story Exchange',
    description: 'Play 1 song that reminds you of our first month, 1 song for our wildest night, and 1 song for our quietest morning.',
    vibeTag: 'SOUNDTRACK',
  },
  {
    id: 'rnd_3',
    category: 'MIDNIGHT RECIPE',
    title: 'The Slappy 2 AM Truffle Toast',
    description: 'Toasted brioche, melted cheddar, a drop of truffle oil, black pepper, and honey. Consume directly over the kitchen sink.',
    vibeTag: 'CULINARY LAW',
  },
  {
    id: 'rnd_4',
    category: 'PLAYFUL DARE',
    title: 'The 30-Second Slow Dance',
    description: 'Drop whatever you are holding. Stand up, turn the volume up 2 notches, and slow dance in the living room for 30 seconds.',
    vibeTag: 'BED PEACE',
  },
  {
    id: 'rnd_5',
    category: 'QUESTION',
    title: 'The 2030 Question',
    description: 'What is one tiny tradition we have now that you hope we are still doing when we are 80 years old?',
    vibeTag: 'LORE',
  },
  {
    id: 'rnd_6',
    category: 'DATE IDEA',
    title: 'Living Room Blanket Fort Cinema',
    description: 'Gather every pillow and duvet in the apartment. Build a structural masterpiece and watch a movie with zero lights on.',
    vibeTag: 'SANCTUARY',
  },
];

export interface MoodOption {
  id: string;
  label: string;
  emoji: string;
  tone: string;
}

export const HIS_MOODS: MoodOption[] = [
  { id: 'chill', label: 'Quiet & Cozy', emoji: '☕', tone: 'Low frequency, cuddly, zero agenda' },
  { id: 'hungry', label: 'Munchies Mission', emoji: '🍔', tone: 'Searching for truffle fries and burgers' },
  { id: 'playful', label: 'Playful Menace', emoji: '😈', tone: 'Ready to tease, joke, and play music loud' },
  { id: 'sleepy', label: 'Eyelid Inspector', emoji: '😴', tone: 'Pretending to listen while dozing off' },
  { id: 'romantic', label: 'Velvet Soft', emoji: '✨', tone: 'Ready for slow songs and wine' },
];

export const HER_MOODS: MoodOption[] = [
  { id: 'bed_peace', label: 'Bed Peace Sanctuary', emoji: '🛏️', tone: 'Duvet fortress, teas, soft lighting' },
  { id: 'sassy', label: 'Right in Advance', emoji: '💅', tone: 'Prepared to win every debate effortlessly' },
  { id: 'chaotic', label: 'Zoomies Mode', emoji: '⚡', tone: 'Dancing through the kitchen at midnight' },
  { id: 'sweet', label: 'Pure Cuddle Bug', emoji: '🧸', tone: '100% affection, demands oversized hoodie' },
  { id: 'adventurous', label: 'Spontaneous Escape', emoji: '🚗', tone: 'Keys in hand, roll down the windows' },
];

export function computeCombinedVibe(
  hisMoodId: string,
  herMoodId: string
): {
  vibeScore: string;
  headline: string;
  description: string;
  recommendedTrack: string;
  dinnerIdea: string;
} {
  const key = `${hisMoodId}+${herMoodId}`;
  if (hisMoodId === 'chill' && herMoodId === 'bed_peace') {
    return {
      vibeScore: '99% Pure Sanctuary',
      headline: 'The Ultimate Bed Peace Convergence',
      description: 'You two are virtually fused with the sofa cushions. Society has lost you for the day, and that is a massive victory.',
      recommendedTrack: 'Bed Peace & Sweet Herbs',
      dinnerIdea: 'Order takeout straight to the door; nobody is putting shoes on tonight.',
    };
  }
  if (hisMoodId === 'playful' || herMoodId === 'chaotic') {
    return {
      vibeScore: '94% Certified Menace',
      headline: 'High Velocity Kitchen Chaos',
      description: 'The apartment is about to host an impromptu dance battle, a cookie heist, and high-volume aux cord debates.',
      recommendedTrack: 'Quantum Chaos Funk',
      dinnerIdea: 'Late-night spicy hot pot or loaded truffle fries with extra dip.',
    };
  }
  if (herMoodId === 'sassy') {
    return {
      vibeScore: '100% Mrs. Slappy Victory',
      headline: 'Diplomatic Surrender Protocol',
      description: 'Mr. Slappy is strongly advised to nod, smile, and present warm tea or potato chips immediately.',
      recommendedTrack: 'Midnight Lo-fi Pulse',
      dinnerIdea: 'Her favorite restaurant, no questions asked, with extra crispy fries.',
    };
  }
  if (hisMoodId === 'hungry' || herMoodId === 'adventurous') {
    return {
      vibeScore: '91% Night Drive Energy',
      headline: 'Pacific Coast Burger Run',
      description: 'Windows down, music echoing across the dashboard, and a late-night diner destination locked in.',
      recommendedTrack: 'Cyberpunk Nightclub Rave',
      dinnerIdea: 'Diner milkshakes, double smashburgers, and diner booths.',
    };
  }
  return {
    vibeScore: '96% Harmonic Frequency',
    headline: 'Our Little World In Balance',
    description: 'Grounded, warm, playful, and completely in your own synchronized orbit.',
    recommendedTrack: 'Sunset Balcony Stargaze',
    dinnerIdea: 'Homemade pasta, warm candles, and your private vinyl soundtrack.',
  };
}
