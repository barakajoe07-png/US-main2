"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.hashSecret = hashSecret;
exports.verifySecret = verifySecret;
exports.maskApiKey = maskApiKey;
exports.loadStore = loadStore;
exports.saveStore = saveStore;
exports.sanitizeUser = sanitizeUser;
exports.sanitizeAIConfigForClient = sanitizeAIConfigForClient;
exports.createSessionToken = createSessionToken;
exports.parseAuthToken = parseAuthToken;
exports.addPhotoCommentToStore = addPhotoCommentToStore;
exports.appendPhotoContextToStore = appendPhotoContextToStore;
const promises_1 = __importDefault(require("fs/promises"));
const path_1 = __importDefault(require("path"));
const crypto_1 = __importDefault(require("crypto"));
const polaroidMemories_1 = require("../src/utils/polaroidMemories");
const gazetteAndQuotes_1 = require("../src/utils/gazetteAndQuotes");
const DATA_DIR = path_1.default.resolve(process.cwd(), 'data');
const STORE_PATH = path_1.default.join(DATA_DIR, 'slappy-store.json');
function hashSecret(secret) {
    const salt = crypto_1.default.randomBytes(16).toString('hex');
    const derived = crypto_1.default.scryptSync(secret, salt, 64).toString('hex');
    return `${salt}:${derived}`;
}
function verifySecret(secret, storedHash) {
    if (!storedHash || !storedHash.includes(':'))
        return false;
    const [salt, originalHex] = storedHash.split(':');
    if (!salt || !originalHex)
        return false;
    const derived = crypto_1.default.scryptSync(secret, salt, 64);
    const original = Buffer.from(originalHex, 'hex');
    if (derived.length !== original.length)
        return false;
    return crypto_1.default.timingSafeEqual(derived, original);
}
function maskApiKey(key) {
    if (!key)
        return '';
    if (key.length <= 10)
        return '••••••';
    return `${key.slice(0, 5)}••••${key.slice(-4)}`;
}
function createInitialStore() {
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
        memories: polaroidMemories_1.DEFAULT_POLAROID_MEMORIES.map((m) => ({
            ...m,
            comments: [...(m.comments || [])],
        })),
        gazetteArticles: gazetteAndQuotes_1.INITIAL_GAZETTE_ARTICLES.map((a) => ({ ...a })),
        coupleQuotes: gazetteAndQuotes_1.INITIAL_COUPLE_QUOTES.map((q) => ({ ...q })),
        customSections: [],
        aiConfig: {
            provider: hasKimiEnv ? 'kimi' : 'auto',
            kimiApiKey: process.env.MOONSHOT_API_KEY || process.env.KIMI_API_KEY || '',
            kimiBaseUrl: process.env.KIMI_BASE_URL || 'https://api.moonshot.ai/v1',
            kimiModel: process.env.KIMI_MODEL || 'kimi-k2-0711-preview',
            geminiApiKey: process.env.GEMINI_API_KEY || '',
            geminiModel: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
            friendName: 'Slappy Bestie',
            friendPersona: 'You are Slappy Bestie — the ride-or-die inner-circle close friend, late-night confidant, and private magazine archivist for Mr. Slappy and Mrs. Slappy. You talk naturally like a real best friend who knows every inside joke, crisp fries tax, 2:45 AM truffle hot pot craving, Arsenal coat flower delivery, and Bed Peace playlist vibe. Warm, sharp, witty, emotionally perceptive, never robotic.',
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
let cachedStore = null;
let writeQueue = Promise.resolve();
async function loadStore() {
    if (cachedStore)
        return cachedStore;
    await promises_1.default.mkdir(DATA_DIR, { recursive: true });
    try {
        const raw = await promises_1.default.readFile(STORE_PATH, 'utf-8');
        const parsed = JSON.parse(raw);
        const base = createInitialStore();
        cachedStore = {
            ...base,
            ...parsed,
            users: Array.isArray(parsed.users) && parsed.users.length > 0 ? parsed.users : base.users,
            sessions: parsed.sessions && typeof parsed.sessions === 'object' ? parsed.sessions : {},
            chatLock: parsed.chatLock ? { ...base.chatLock, ...parsed.chatLock } : base.chatLock,
            chatMessages: Array.isArray(parsed.chatMessages) ? parsed.chatMessages : base.chatMessages,
            memories: Array.isArray(parsed.memories) && parsed.memories.length > 0
                ? parsed.memories.map((m) => ({ ...m, comments: m.comments || [] }))
                : base.memories,
            gazetteArticles: Array.isArray(parsed.gazetteArticles) && parsed.gazetteArticles.length > 0
                ? parsed.gazetteArticles
                : base.gazetteArticles,
            coupleQuotes: Array.isArray(parsed.coupleQuotes) && parsed.coupleQuotes.length > 0
                ? parsed.coupleQuotes
                : base.coupleQuotes,
            customSections: Array.isArray(parsed.customSections) ? parsed.customSections : [],
            aiConfig: parsed.aiConfig ? { ...base.aiConfig, ...parsed.aiConfig } : base.aiConfig,
        };
    }
    catch {
        cachedStore = createInitialStore();
        await saveStore(cachedStore);
    }
    return cachedStore;
}
async function saveStore(store) {
    const target = store || cachedStore;
    if (!target)
        return;
    cachedStore = target;
    writeQueue = writeQueue.then(async () => {
        await promises_1.default.mkdir(DATA_DIR, { recursive: true });
        const tmpPath = `${STORE_PATH}.${process.pid}.${Date.now()}.tmp`;
        await promises_1.default.writeFile(tmpPath, JSON.stringify(target, null, 2), 'utf-8');
        await promises_1.default.rename(tmpPath, STORE_PATH);
    });
    await writeQueue;
}
function sanitizeUser(user) {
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
function sanitizeAIConfigForClient(cfg) {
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
function createSessionToken() {
    return crypto_1.default.randomBytes(32).toString('hex');
}
function parseAuthToken(headerValue, cookieHeader) {
    if (headerValue && headerValue.startsWith('Bearer ')) {
        const t = headerValue.slice(7).trim();
        if (t)
            return t;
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
function addPhotoCommentToStore(store, memoryId, author, text) {
    const idx = store.memories.findIndex((m) => m.id === memoryId);
    if (idx === -1)
        return null;
    const displayAuthor = author || store.aiConfig.friendName || 'Slappy Bestie';
    const comment = {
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
    const updated = {
        ...existing,
        comments: [...(existing.comments || []), comment],
    };
    store.memories[idx] = updated;
    return { memory: updated, comment };
}
function appendPhotoContextToStore(store, memoryId, extraContext, replaceTitle) {
    const idx = store.memories.findIndex((m) => m.id === memoryId);
    if (idx === -1)
        return null;
    const existing = store.memories[idx];
    const mergedStory = existing.story.includes(extraContext.trim())
        ? existing.story
        : `${existing.story.trim()}\n\n[Archivist Note]: ${extraContext.trim()}`;
    const updated = {
        ...existing,
        title: replaceTitle?.trim() || existing.title,
        story: mergedStory,
    };
    store.memories[idx] = updated;
    return updated;
}
