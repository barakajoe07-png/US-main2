import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import {
  DEFAULT_POLAROID_MEMORIES,
  PolaroidMemory,
  PolaroidComment,
} from '../src/utils/polaroidMemories';
import {
  INITIAL_GAZETTE_ARTICLES,
  INITIAL_COUPLE_QUOTES,
  GazetteArticle,
  CoupleQuote,
} from '../src/utils/gazetteAndQuotes';

export type CoupleRole = 'Mr. Slappy' | 'Mrs. Slappy';
export type ChatSender = CoupleRole | 'Slappy Bestie';

export interface AIActionApplied {
  type: 'photo_comment' | 'photo_context' | 'gazette_article' | 'custom_section' | 'quote';
  label: string;
  targetId?: string;
  sectionId?: string;
}

export interface StoredChatMessage {
  id: string;
  sender: ChatSender;
  text?: string;
  imageUrl?: string;
  audioUrl?: string;
  audioDuration?: number;
  timestamp: string;
  reactions?: Record<string, number>;
  meta?: {
    isAI?: boolean;
    provider?: string;
    model?: string;
    actionsApplied?: AIActionApplied[];
  };
}

export interface StoredUser {
  id: string;
  username: string;
  displayName: string;
  role: CoupleRole;
  isAdmin: boolean;
  avatarPhoto: string;
  bio: string;
  passwordHash: string;
  createdAt: string;
  lastLoginAt?: string;
}

export interface StoredSession {
  token: string;
  userId: string;
  username: string;
  createdAt: string;
  expiresAt: string;
}

export interface ChatLockConfig {
  enabled: boolean;
  passcodeHash: string;
  hint: string;
  updatedAt: string;
}

export interface CustomSectionBlock {
  id: string;
  heading: string;
  tag?: string;
  body: string;
  quote?: string;
  photoId?: string;
  createdAt: string;
}

export interface CustomEditorialSection {
  id: string;
  num: string;
  title: string;
  subtitle: string;
  layout: 'broadsheet' | 'scrapbook' | 'manifesto' | 'dispatch';
  accentColor?: string;
  blocks: CustomSectionBlock[];
  createdBy: string;
  createdAt: string;
  sourceNote?: string;
}

export interface SlappyAIConfig {
  provider: 'kimi' | 'gemini' | 'auto';
  kimiApiKey: string;
  kimiBaseUrl: string;
  kimiModel: string;
  geminiApiKey: string;
  geminiModel: string;
  friendName: string;
  friendPersona: string;
  autoJoinChat: boolean;
  allowAutoActionsInChat: boolean;
  sharedContextNotes: string[];
}

export interface SlappyStoreData {
  version: number;
  users: StoredUser[];
  sessions: Record<string, StoredSession>;
  chatLock: ChatLockConfig;
  chatMessages: StoredChatMessage[];
  memories: PolaroidMemory[];
  gazetteArticles: GazetteArticle[];
  coupleQuotes: CoupleQuote[];
  customSections: CustomEditorialSection[];
  aiConfig: SlappyAIConfig;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'slappy-store.json');

export function hashSecret(secret: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(secret, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifySecret(secret: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, originalHex] = storedHash.split(':');
  if (!salt || !originalHex) return false;
  const derived = crypto.scryptSync(secret, salt, 64);
  const original = Buffer.from(originalHex, 'hex');
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

export function maskApiKey(key?: string): string {
  if (!key) return '';
  if (key.length <= 10) return '••••••';
  return `${key.slice(0, 5)}••••${key.slice(-4)}`;
}

function createInitialStore(): SlappyStoreData {
  const now = new Date().toISOString();
  const hasKimiEnv = Boolean(process.env.MOONSHOT_API_KEY || process.env.KIMI_API_KEY);

  return {
    version: 1,
    users: [
      {
        id: 'usr_mr_slappy',
        username: 'mr.slappy',
        displayName: 'Mr. Slappy',
        role: 'Mr. Slappy',
        isAdmin: true,
        avatarPhoto: '/ourphoto/photo-04-flowers-give.jpeg',
        bio: 'Curator of midnight tunes, Arsenal jersey flower deliveries, and dramatic eyebrow commentary.',
        passwordHash: hashSecret('slappy'),
        createdAt: now,
      },
      {
        id: 'usr_mrs_slappy',
        username: 'mrs.slappy',
        displayName: 'Mrs. Slappy',
        role: 'Mrs. Slappy',
        isAdmin: true,
        avatarPhoto: '/ourphoto/photo-09-mrs-portrait.jpeg',
        bio: 'Keeper of crimson sunset aesthetics, silk wraps, crisp fries policy, and warm sanctuary vibes.',
        passwordHash: hashSecret('slappy'),
        createdAt: now,
      },
    ],
    sessions: {},
    chatLock: {
      enabled: true,
      passcodeHash: hashSecret('0808'),
      hint: 'Default issue code: 0808 (changeable in Admin)',
      updatedAt: now,
    },
    chatMessages: [
      {
        id: 'seed_msg_1',
        sender: 'Mrs. Slappy',
        text: 'Did you bring the extra crispy fries or am I initiating a federal relationship audit?',
        timestamp: new Date(Date.now() - 1000 * 60 * 48).toISOString(),
        reactions: { '🍟': 2 },
      },
      {
        id: 'seed_msg_2',
        sender: 'Mr. Slappy',
        text: 'Double bag, extra garlic dip, already playing Bed Peace in the car.',
        timestamp: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
        reactions: { '💛': 1 },
      },
      {
        id: 'seed_msg_3',
        sender: 'Slappy Bestie',
        text: "I'm officially saving that fried potato defense for the next Slappy Gazette headline. Drop @bestie whenever you want me to comment on a photo, turn tonight's chaos into news, or spin up a whole new page.",
        timestamp: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
        reactions: { '✨': 2 },
        meta: {
          isAI: true,
          provider: 'archive',
          model: 'inner-circle',
        },
      },
    ],
    memories: DEFAULT_POLAROID_MEMORIES.map((m) => ({
      ...m,
      comments: [...(m.comments || [])],
    })),
    gazetteArticles: INITIAL_GAZETTE_ARTICLES.map((a) => ({ ...a })),
    coupleQuotes: INITIAL_COUPLE_QUOTES.map((q) => ({ ...q })),
    customSections: [],
    aiConfig: {
      provider: hasKimiEnv ? 'kimi' : 'auto',
      kimiApiKey: process.env.MOONSHOT_API_KEY || process.env.KIMI_API_KEY || '',
      kimiBaseUrl: process.env.KIMI_BASE_URL || 'https://api.moonshot.ai/v1',
      kimiModel: process.env.KIMI_MODEL || 'kimi-k2-0711-preview',
      geminiApiKey: process.env.GEMINI_API_KEY || '',
      geminiModel: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
      friendName: 'Slappy Bestie',
      friendPersona:
        'You are Slappy Bestie — the ride-or-die inner-circle close friend, late-night confidant, and private magazine archivist for Mr. Slappy and Mrs. Slappy. You talk naturally like a real best friend who knows every inside joke, crisp fries tax, 2:45 AM truffle hot pot craving, Arsenal coat flower delivery, and Bed Peace playlist vibe. Warm, sharp, witty, emotionally perceptive, never robotic.',
      autoJoinChat: false,
      allowAutoActionsInChat: true,
      sharedContextNotes: [
        'Rule #17: Bed Peace & Sweet Herbs stays in permanent rotation.',
        'Standing Policy: Crispy fries belong to both partners; stealing the bottom bag fries triggers a federal audit.',
        '2:45 AM Nairobi late-night hot pot runs and impromptu bouquet drops are canonical lore.',
      ],
    },
  };
}

let cachedStore: SlappyStoreData | null = null;
let writeQueue: Promise<void> = Promise.resolve();

export async function loadStore(): Promise<SlappyStoreData> {
  if (cachedStore) return cachedStore;

  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<SlappyStoreData>;
    const base = createInitialStore();
    cachedStore = {
      ...base,
      ...parsed,
      users: Array.isArray(parsed.users) && parsed.users.length > 0 ? parsed.users : base.users,
      sessions: parsed.sessions && typeof parsed.sessions === 'object' ? parsed.sessions : {},
      chatLock: parsed.chatLock ? { ...base.chatLock, ...parsed.chatLock } : base.chatLock,
      chatMessages: Array.isArray(parsed.chatMessages) ? parsed.chatMessages : base.chatMessages,
      memories:
        Array.isArray(parsed.memories) && parsed.memories.length > 0
          ? parsed.memories.map((m) => ({ ...m, comments: m.comments || [] }))
          : base.memories,
      gazetteArticles:
        Array.isArray(parsed.gazetteArticles) && parsed.gazetteArticles.length > 0
          ? parsed.gazetteArticles
          : base.gazetteArticles,
      coupleQuotes:
        Array.isArray(parsed.coupleQuotes) && parsed.coupleQuotes.length > 0
          ? parsed.coupleQuotes
          : base.coupleQuotes,
      customSections: Array.isArray(parsed.customSections) ? parsed.customSections : [],
      aiConfig: parsed.aiConfig ? { ...base.aiConfig, ...parsed.aiConfig } : base.aiConfig,
    };
  } catch {
    cachedStore = createInitialStore();
    await saveStore(cachedStore);
  }

  return cachedStore;
}

export async function saveStore(store?: SlappyStoreData): Promise<void> {
  const target = store || cachedStore;
  if (!target) return;
  cachedStore = target;

  writeQueue = writeQueue.then(async () => {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tmpPath = `${STORE_PATH}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(tmpPath, JSON.stringify(target, null, 2), 'utf-8');
    await fs.rename(tmpPath, STORE_PATH);
  });

  await writeQueue;
}

export function sanitizeUser(user: StoredUser) {
  return {
    id: user.id,
    username: user.username,
    displayName: user.displayName,
    role: user.role,
    isAdmin: user.isAdmin,
    avatarPhoto: user.avatarPhoto,
    bio: user.bio,
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt,
  };
}

export function sanitizeAIConfigForClient(cfg: SlappyAIConfig) {
  return {
    provider: cfg.provider,
    hasKimiKey: Boolean(cfg.kimiApiKey || process.env.MOONSHOT_API_KEY || process.env.KIMI_API_KEY),
    kimiKeyMasked: maskApiKey(cfg.kimiApiKey || process.env.MOONSHOT_API_KEY || process.env.KIMI_API_KEY),
    kimiBaseUrl: cfg.kimiBaseUrl,
    kimiModel: cfg.kimiModel,
    hasGeminiKey: Boolean(cfg.geminiApiKey || process.env.GEMINI_API_KEY),
    geminiKeyMasked: maskApiKey(cfg.geminiApiKey || process.env.GEMINI_API_KEY),
    geminiModel: cfg.geminiModel,
    friendName: cfg.friendName,
    friendPersona: cfg.friendPersona,
    autoJoinChat: cfg.autoJoinChat,
    allowAutoActionsInChat: cfg.allowAutoActionsInChat,
    sharedContextNotes: cfg.sharedContextNotes,
  };
}

export function createSessionToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export function parseAuthToken(headerValue?: string, cookieHeader?: string): string | null {
  if (headerValue && headerValue.startsWith('Bearer ')) {
    const t = headerValue.slice(7).trim();
    if (t) return t;
  }
  if (cookieHeader) {
    const parts = cookieHeader.split(';');
    for (const p of parts) {
      const [k, ...rest] = p.trim().split('=');
      if (k === 'slappy_session') {
        return decodeURIComponent(rest.join('='));
      }
    }
  }
  return null;
}

export function addPhotoCommentToStore(
  store: SlappyStoreData,
  memoryId: string,
  author: string,
  text: string
): { memory: PolaroidMemory; comment: PolaroidComment } | null {
  const idx = store.memories.findIndex((m) => m.id === memoryId);
  if (idx === -1) return null;
  const displayAuthor = author || store.aiConfig.friendName || 'Slappy Bestie';
  const comment: PolaroidComment = {
    id: `cmt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    author: displayAuthor,
    text: text.trim(),
    createdAt: new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
  };
  const existing = store.memories[idx];
  const updated: PolaroidMemory = {
    ...existing,
    comments: [...(existing.comments || []), comment],
  };
  store.memories[idx] = updated;
  return { memory: updated, comment };
}

export function appendPhotoContextToStore(
  store: SlappyStoreData,
  memoryId: string,
  extraContext: string,
  replaceTitle?: string
): PolaroidMemory | null {
  const idx = store.memories.findIndex((m) => m.id === memoryId);
  if (idx === -1) return null;
  const existing = store.memories[idx];
  const mergedStory = existing.story.includes(extraContext.trim())
    ? existing.story
    : `${existing.story.trim()}\n\n[Archivist Note]: ${extraContext.trim()}`;
  const updated: PolaroidMemory = {
    ...existing,
    title: replaceTitle?.trim() || existing.title,
    story: mergedStory,
  };
  store.memories[idx] = updated;
  return updated;
}
