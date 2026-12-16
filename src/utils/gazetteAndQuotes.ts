export interface GazetteArticle {
  id: string;
  volume: string;
  issueDate: string;
  headline: string;
  subhead: string;
  leadParagraph: string;
  category: 'INVESTIGATION' | 'BREAKING DISASTER' | 'TREATY' | 'EDITORIAL' | 'SPORTS & LEISURE';
  author: string;
  photoUrl?: string;
  quoteSnippet?: string;
  readTime: string;
}

export interface CoupleQuote {
  id: string;
  quote: string;
  speaker: 'Mr. Slappy' | 'Mrs. Slappy' | 'Both' | 'Overheard at 2 AM';
  context: string;
  date: string;
  category: 'late_night' | 'argument' | 'food' | 'romance' | 'chaos';
  upvotes: number;
}

export const GAZETTE_STORAGE_KEY = 'slappy_gazette_editions_v1';
export const QUOTES_STORAGE_KEY = 'slappy_quotes_archive_v1';

export const INITIAL_GAZETTE_ARTICLES: GazetteArticle[] = [
  {
    id: 'gaz_1',
    volume: 'VOL. XII · NO. 42',
    issueDate: 'NOVEMBER 19, 2026',
    headline: 'Local Woman Wins Argument She Started 10 Minutes Ago With Zero Evidence',
    subhead: 'Eyewitness accounts confirm a single raised eyebrow rendered all counter-arguments completely void and legally unenforceable.',
    leadParagraph:
      'In what legal scholars are calling an unprecedented triumph of pure charisma over objective reality, Mrs. Slappy successfully concluded a dispute regarding whether the living room thermostat should remain at 73 degrees. Mr. Slappy was observed nodding vigorously while attempting to remember his original thesis.',
    category: 'BREAKING DISASTER',
    author: 'By Chief Investigative Bureau',
    readTime: '2 min read',
    quoteSnippet: '“I wasn’t even mad, I was just right in advance.” — Mrs. Slappy',
  },
  {
    id: 'gaz_2',
    volume: 'VOL. XII · NO. 41',
    issueDate: 'NOVEMBER 12, 2026',
    headline: 'Man Spotted Selecting the Same Song for the 17th Consecutive Time in Moving Vehicle',
    subhead: '“It just has the right snare drum,” suspects claim as passengers reach for the emergency brake.',
    leadParagraph:
      'Highway patrol was alerted after a compact vehicle was seen cruising down Pacific Coast Highway with Jhené Aiko’s Bed Peace looping endlessly since Santa Barbara. When questioned, Mr. Slappy defended the playlist choice citing optimal acoustic reverberation and emotional balance.',
    category: 'INVESTIGATION',
    author: 'Music Bureau Correspondent',
    readTime: '3 min read',
    quoteSnippet: '“If you skip before the bridge hits, the whole drive doesn’t count.”',
  },
  {
    id: 'gaz_3',
    volume: 'VOL. XII · NO. 40',
    issueDate: 'NOVEMBER 05, 2026',
    headline: 'Emergency 2:45 AM Truffle Hot Pot Declared Essential Civic Service',
    subhead: 'Official diplomatic treaty signed between sofa and kitchen counter.',
    leadParagraph:
      'Following a 4-minute debate over whether anyone was hungry, a full boiling broth station was deployed on the dining table. Scientific measurements confirmed that late-night hot pot tastes 400% superior when consumed in matching sweatpants while playing vinyl records.',
    category: 'TREATY',
    author: 'Culinary Diplomatic Envoy',
    readTime: '2 min read',
    quoteSnippet: '“We said we were going to bed, but broth is also a form of rest.”',
  },
  {
    id: 'gaz_4',
    volume: 'VOL. XII · NO. 39',
    issueDate: 'OCTOBER 28, 2026',
    headline: 'Historic Accord Reached: Aux Cord Sovereignty Granted to Passenger Seat',
    subhead: 'The Driver retains veto rights only during parallel parking maneuvers and heavy rain.',
    leadParagraph:
      'After months of covert skips and Bluetooth skirmishes, the High Council of Slappy has ratified the 2026 Road Trip Charter. The passenger now holds undisputed dominion over Spotify queues, provided a snack is offered to the driver at regular 45-minute intervals.',
    category: 'TREATY',
    author: 'Transit Authority',
    readTime: '1 min read',
    quoteSnippet: '“With great aux power comes great responsibility for the vibe.”',
  },
];

export const INITIAL_COUPLE_QUOTES: CoupleQuote[] = [
  {
    id: 'q_1',
    quote: '“I’m not asleep, I’m just inspecting the inside of my eyelids while you explain the plot.”',
    speaker: 'Mr. Slappy',
    context: 'Movie night 22 minutes into a 3-hour sci-fi epic',
    date: 'Nov 14, 2026',
    category: 'late_night',
    upvotes: 32,
  },
  {
    id: 'q_2',
    quote: '“I don’t want food, but if you order fries and don’t give me the crispy ones, our relationship is under federal audit.”',
    speaker: 'Mrs. Slappy',
    context: 'At the burger drive-thru at 1:15 AM',
    date: 'Nov 02, 2026',
    category: 'food',
    upvotes: 48,
  },
  {
    id: 'q_3',
    quote: '“Let’s just stay in this warm blanket fort until society figures out whatever it’s doing out there.”',
    speaker: 'Both',
    context: 'Rainy Sunday morning with no alarms',
    date: 'Oct 20, 2026',
    category: 'romance',
    upvotes: 61,
  },
  {
    id: 'q_4',
    quote: '“Level 5 Reaper hot pot is not that spicy, watch me.” (Narrator: He proceeded to drink two liters of soy milk while whispering).',
    speaker: 'Mr. Slappy',
    context: 'Downtown Sichuan restaurant',
    date: 'Sep 29, 2026',
    category: 'chaos',
    upvotes: 55,
  },
  {
    id: 'q_5',
    quote: '“I am 99% sweet and reasonable, and 1% completely prepared to steal your oversized hoodie forever.”',
    speaker: 'Mrs. Slappy',
    context: 'Leaving the apartment for a coffee walk',
    date: 'Sep 15, 2026',
    category: 'argument',
    upvotes: 42,
  },
  {
    id: 'q_6',
    quote: '“If we ever get lost in the desert, at least we have good taste in synths and enough blankets to build a kingdom.”',
    speaker: 'Overheard at 2 AM',
    context: 'Joshua Tree tailgate stargazing session',
    date: 'Apr 03, 2026',
    category: 'romance',
    upvotes: 70,
  },
];
