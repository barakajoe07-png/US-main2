export type OpenWhenMood =
  | 'bored'
  | 'missing'
  | 'annoyed'
  | 'celebrating'
  | 'laugh'
  | 'late_night';

export interface OpenWhenLetter {
  id: string;
  trigger: string;
  mood: OpenWhenMood;
  sealColor: string;
  isOpened: boolean;
  openedAt?: string;
  sealLabel: string;
  author: 'Mr. Slappy' | 'Mrs. Slappy' | 'From Us to Us';
  content: string;
  prescription: string;
  songTrackId?: string;
  audioVoiceNoteUrl?: string;
  photoUrl?: string;
}

export interface TimeCapsule {
  id: string;
  title: string;
  author: string;
  targetUnlockDate: string; // ISO format or date string
  isLocked: boolean;
  prediction: string;
  secretMessage: string;
  coverImage?: string;
}

export const OPEN_WHEN_STORAGE_KEY = 'slappy_open_when_letters_v1';
export const TIME_CAPSULE_STORAGE_KEY = 'slappy_time_capsules_v1';

export const INITIAL_OPEN_WHEN_LETTERS: OpenWhenLetter[] = [
  {
    id: 'ow_1',
    trigger: 'Open when you’re missing each other',
    mood: 'missing',
    sealColor: '#E07A5F', // Muted Coral
    sealLabel: 'BREAK SEAL · DISTANCE DEFEATED',
    isOpened: false,
    author: 'From Us to Us',
    content:
      'Hey favorite human. If we are apart right now, look out the window for five seconds. Same sky, same stars, same frequency. Remember our quiet rainy evening under the neon awning and how everything always feels right the moment we’re back on the couch together. Send me a quick text with your favorite emoji right now.',
    prescription: 'Prescription: Play "Bed Peace & Sweet Herbs", wrap yourself in the vintage wool throw, and check your phone in 5 minutes.',
    songTrackId: 'bed_peace_vibe',
    photoUrl: '/ourphoto/photo-05-flowers-smile.jpeg',
  },
  {
    id: 'ow_birthday',
    trigger: 'Open on Mrs. Slappy’s Birthday 🎂',
    mood: 'celebrating',
    sealColor: '#8E3542',
    sealLabel: 'BREAK SEAL · QUEEN BIRTHDAY ARCHIVE',
    isOpened: false,
    author: 'Mr. Slappy',
    content:
      'Happy Birthday to my favorite human in the entire universe! 💅👑 Seeing your radiant smile today holding your surprise flower bouquet and chocolates was the best moment of the year. 100% love, forever my Slappy, always and forever.',
    prescription: 'Prescription: Unlimited birthday pampering, royal dessert priority, and Mrs. Slappy arguments win rate set to 100%.',
    songTrackId: 'bed_peace_vibe',
    photoUrl: '/ourphoto/photo-04-flowers-give.jpeg',
  },
  {
    id: 'ow_2',
    trigger: 'Open when you’re annoyed at me',
    mood: 'annoyed',
    sealColor: '#7D3C46', // Rosewood
    sealLabel: 'BREAK SEAL · PEACE OFFERING',
    isOpened: false,
    author: 'From Us to Us',
    content:
      'Take a breath! You are 100% allowed to be annoyed. But before you banish me to the dog bed, remember: I probably did something absent-minded rather than malicious. I am officially invoking the "Ice Cream & Head Scratches" clause of our verbal contract. Truce?',
    prescription: 'Prescription: I owe you your choice of dinner, full veto power over the TV, and zero defensive rebuttals for 24 hours.',
    songTrackId: 'lofi_pulse',
  },
  {
    id: 'ow_3',
    trigger: 'Open when you need a good laugh',
    mood: 'laugh',
    sealColor: '#D9F944', // Acid Lime
    sealLabel: 'BREAK SEAL · 99% UNSERIOUS',
    isOpened: false,
    author: 'Mr. Slappy',
    content:
      'Remember that time in the desert when you thought a tumbleweed was a small bear and whispered "act natural" before power-walking into a cactus? Or when I tried to act cool ordering in fluent Spanish and ended up accidentally ordering twelve orders of extra onions? We are a glorious comedy show.',
    prescription: 'Prescription: Watch 3 absurd videos together, take a blurry selfie, and don’t delete it.',
    songTrackId: 'chaos_groove',
    photoUrl: '/ourphoto/photo-11-couple-neon-red.jpeg',
  },
  {
    id: 'ow_4',
    trigger: 'Open when we’re celebrating a win',
    mood: 'celebrating',
    sealColor: '#958BB6', // Lavender
    sealLabel: 'BREAK SEAL · POP THE CORK',
    isOpened: false,
    author: 'From Us to Us',
    content:
      'YOU DID IT! WE DID IT! Whatever mountain you just climbed or milestone we just crossed, take a second to look back at where we started. Every late-night brain dump, every cup of lukewarm coffee, every doubt — completely obliterated. I am so ridiculously proud of you.',
    prescription: 'Prescription: Fancy dinner tonight, dessert first, and zero talk about work or tomorrow’s calendar.',
    songTrackId: 'cyber_rave',
  },
  {
    id: 'ow_5',
    trigger: 'Open when it’s past 2:00 AM and you can’t sleep',
    mood: 'late_night',
    sealColor: '#26201C', // Ink Charcoal
    sealLabel: 'BREAK SEAL · 2:00 AM WHISPERS',
    isOpened: false,
    author: 'From Us to Us',
    content:
      'The whole city is quiet now. If your brain is spinning through to-do lists or racing thoughts, hand them over to me. You don’t have to solve anything tonight. The only job right now is breathing, feeling the cool pillow, and knowing tomorrow is completely fresh.',
    prescription: 'Prescription: Slow breathing (4 in, 7 hold, 8 out), dim the phone to 0%, and listen to the ambient synth hum.',
    songTrackId: 'sunset_balcony',
    photoUrl: '/ourphoto/photo-03.jpeg',
  },
  {
    id: 'ow_6',
    trigger: 'Open when you’re utterly bored',
    mood: 'bored',
    sealColor: '#06B6D4', // Cyan
    sealLabel: 'BREAK SEAL · EMERGENCY ADVENTURE',
    isOpened: false,
    author: 'From Us to Us',
    content:
      'Boredom detected! Immediate protocol: You have 10 minutes to grab shoes and keys. We are driving to the nearest 24-hour convenience store to purchase one ridiculously unnecessary snack item each and rate them out of 10 in the parking lot with the radio blast.',
    prescription: 'Prescription: Go to Slappy Arcade right now and challenge me to "Who Knows Who Better".',
    songTrackId: 'chaos_groove',
  },
];

export const INITIAL_TIME_CAPSULES: TimeCapsule[] = [
  {
    id: 'capsule_1',
    title: 'Letter to Our 5-Year Selves',
    author: 'Mr. & Mrs. Slappy',
    targetUnlockDate: '2029-12-31T23:59:59Z',
    isLocked: true,
    prediction: 'By 2030, we predict we will have visited Japan, own an espresso machine with too many dials, and still argue about who controls the car thermostat.',
    secretMessage: 'If you are reading this in 2030: look at how far you came. Did you take that camper van trip along the Amalfi coast? Did you keep Sunday mornings sacred? We love you from the past.',
  },
  {
    id: 'capsule_2',
    title: 'The Road Trip Reunion Prediction',
    author: 'Mrs. Slappy',
    targetUnlockDate: '2027-08-14T00:00:00Z',
    isLocked: true,
    prediction: 'Predicting that Mr. Slappy has finally stopped skipping to the 17th song before song 1 finishes.',
    secretMessage: 'We made a pact to watch the sunset from Big Sur with portable decks. Unlock this on the cliffs with the ocean crashing below.',
  },
];
