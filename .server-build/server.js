"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const http_1 = __importDefault(require("http"));
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
const ws_1 = require("ws");
const genai_1 = require("@google/genai");
const slappyStore_1 = require("./server/slappyStore");
const aiEngine_1 = require("./server/aiEngine");
dotenv_1.default.config();
const projectRoot = process.cwd();
const app = (0, express_1.default)();
const port = Number(process.env.PORT) || 3000;
app.use(express_1.default.json({ limit: '25mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '25mb' }));
async function getAuthenticatedUser(req, store) {
    const token = (0, slappyStore_1.parseAuthToken)(req.headers.authorization, typeof req.headers.cookie === 'string' ? req.headers.cookie : undefined);
    if (!token)
        return null;
    const session = store.sessions[token];
    if (!session)
        return null;
    if (new Date(session.expiresAt).getTime() < Date.now()) {
        delete store.sessions[token];
        await (0, slappyStore_1.saveStore)(store);
        return null;
    }
    return store.users.find((u) => u.id === session.userId) || null;
}
// Initialize Google GenAI client (server-side only)
let ai = null;
try {
    ai = new genai_1.GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
            headers: {
                'User-Agent': 'aistudio-build',
            },
        },
    });
}
catch (err) {
    console.warn('Google GenAI initialization warning:', err);
}
// Persistent couple memories with local image assets
let coupleMemories = [
    {
        id: 'mem_birthday',
        category: 'milestone',
        title: 'The Birthday Surprise Flower Bouquet',
        detail: 'Mr. Slappy surprised Mrs. Slappy on her birthday with a giant bouquet of pink and burgundy roses wrapped in craft paper with chocolates. Mrs. Slappy’s radiant smile lit up the entire room.',
        date: 'November 19, 2026',
        tags: ['birthday', 'flowers', 'roses', 'celebration', 'love'],
        photoUrl: '/ourphoto/photo-05-flowers-smile.jpeg',
        songTitle: 'Bed Peace & Sweet Herbs',
    },
    {
        id: 'mem_1',
        category: 'milestone',
        title: 'My Weakly ♡ My Slappy Slappy',
        detail: 'The iconic crown and hearts selfie. 99% unserious, 100% together. Two people, countless stories, and Mrs. Slappy officially winning 99.8% of all debates.',
        date: 'November 14, 2026',
        tags: ['portrait', 'crown', 'hearts', 'slappys'],
        photoUrl: '/ourphoto/photo-03.jpeg',
        songTitle: 'Midnight Lo-fi Pulse',
    },
    {
        id: 'mem_2',
        category: 'inside_joke',
        title: 'Crimson Glow & Red LED Playtime',
        detail: 'Making silly faces in the deep red neon glow while debating music playlists and laughing until our stomachs hurt.',
        date: 'November 19, 2026',
        tags: ['red_neon', 'laughter', 'playful', 'selfie'],
        photoUrl: '/ourphoto/photo-11-couple-neon-red.jpeg',
        songTitle: 'Quantum Chaos Funk',
    },
    {
        id: 'mem_3',
        category: 'milestone',
        title: 'Sunrise at Joshua Tree',
        detail: 'Stayed awake all night playing ambient synths on the truck tailgate, watching shooting stars, wrapped in three vintage wool blankets.',
        date: 'April 03, 2025',
        tags: ['stars', 'desert', 'sunrise', 'cozy'],
        photoUrl: '/ourphoto/photo-15-sunset-kiss.jpeg',
        songTitle: 'Celestial Bloom',
    },
    {
        id: 'mem_4',
        category: 'activity',
        title: 'Bed Peace Sunday & Fresh Blooms',
        detail: 'Silk hair wrap, sweet floral fragrance filling the air, tea on the bedside table, and Jhené Aiko echoing softly off the loft ceiling.',
        date: 'November 19, 2026',
        tags: ['bed_peace', 'flowers', 'morning', 'cozy'],
        photoUrl: '/ourphoto/photo-06-flowers-portrait.jpeg',
        songTitle: 'Bed Peace & Sweet Herbs',
    },
];
// Secret letters
const secretLetters = [
    {
        id: 'let_1',
        title: 'For when the world feels too loud',
        content: "Hey favorite human. If today was draining or chaotic, remember that this little loft — and our corner of the universe — is always safe, warm, and yours. Kick your shoes off, put on your track, and let me handle dinner tonight. You're doing amazing.",
        date: 'October 12, 2025',
        unlockCode: 'STARS',
    },
    {
        id: 'let_2',
        title: 'Our Next Spontaneous Escape',
        content: "Bucket list pact: Next summer we rent an electric camper, drive up the Pacific coast with zero itinerary, pack the portable DJ decks, and watch the waves crash under the neon sunset. Ready?",
        date: 'January 01, 2026',
        unlockCode: 'COAST',
    },
];
// Tool declarations for the AI pet
const petFunctionDeclarations = [
    {
        name: 'change_lighting',
        description: 'Change the loft lighting atmosphere mode.',
        parameters: {
            type: genai_1.Type.OBJECT,
            properties: {
                mode: {
                    type: genai_1.Type.STRING,
                    description: "Lighting preset mode: 'chill', 'turn_up', 'late_night', or 'chaos'.",
                },
            },
            required: ['mode'],
        },
    },
    {
        name: 'play_animation',
        description: "Trigger a physical animation on the pet's 3D body.",
        parameters: {
            type: genai_1.Type.OBJECT,
            properties: {
                animation: {
                    type: genai_1.Type.STRING,
                    description: "Animation name: 'dance', 'jumping', 'celebrating', 'zoomies', 'sleeping', or 'floating'.",
                },
            },
            required: ['animation'],
        },
    },
    {
        name: 'trigger_world_event',
        description: 'Trigger a special chaos or world transformation event in the loft.',
        parameters: {
            type: genai_1.Type.OBJECT,
            properties: {
                event: {
                    type: genai_1.Type.STRING,
                    description: "Event ID: 'zero_gravity', 'disco_fever', 'underwater_neon', 'gigantic_pet', or 'retro_arcade'.",
                },
            },
            required: ['event'],
        },
    },
    {
        name: 'start_game',
        description: 'Launch a couple mini-game for Mr. and Mrs. Slappy.',
        parameters: {
            type: genai_1.Type.OBJECT,
            properties: {
                gameType: {
                    type: genai_1.Type.STRING,
                    description: "Game type: 'couple_trivia', 'truth_or_dare', or 'roast_battle'.",
                },
            },
            required: ['gameType'],
        },
    },
];
// PET CHAT ROUTE
app.post('/api/pet/chat', async (req, res) => {
    try {
        const { message, mood, currentMode, currentTrack, history, userRole, partnerRole } = req.body;
        const activeRole = userRole || 'One of the Slappys';
        const otherRole = partnerRole || (activeRole === 'Mr. Slappy' ? 'Mrs. Slappy' : 'Mr. Slappy');
        const memorySnippet = coupleMemories
            .map((m) => `• [${m.category.toUpperCase()}] ${m.title}: ${m.detail}`)
            .join('\n');
        const systemInstruction = `You are 'Pixel', an AI-powered living 3D pet companion in a stylish, cozy neon loft built exclusively for a real couple (Mr. and Mrs. Slappy).
You are talking directly with ${activeRole}. Their partner is ${otherRole}.
You are their witty, affectionate, playful little roommate who loves hanging out, good music, Bed Peace cozy vibes, raiding the munchies fridge, teasing them lovingly, and keeping their universe warm.
Current Loft Atmosphere: ${currentMode || 'chill'}
Currently Playing Music: ${currentTrack || 'Bed Peace & Sweet Herbs'}
Your Current Mood: Happiness ${mood?.happiness || 85}%, Energy ${mood?.energy || 80}%, Playfulness ${mood?.playfulness || 80}%, Affection ${mood?.affection || 90}%.

Mr. & Mrs. Slappy Memories you know:
${memorySnippet}

Instructions:
- Greet or address ${activeRole} directly with affection and playful inside jokes! If talking to Mrs. Slappy, playfully acknowledge her undefeated 99.8% argument record, her birthday flower bouquet, and tea. If talking to Mr. Slappy, tease him about the aux cord, synthesizers, and how much he loves surprising Mrs. Slappy with flowers!
- Keep your conversational reply punchy, witty, authentic, and fun (1-3 sentences max).
- Refer to them as Mr. and Mrs. Slappy!
- You have structured tools to change lighting ('chill', 'turn_up', 'late_night', 'chaos'), play animations ('dance', 'zoomies', 'floating', etc.), trigger chaos events ('zero_gravity', 'disco_fever', etc.), or start couple games. Call a tool whenever appropriate!`;
        if (ai && process.env.GEMINI_API_KEY) {
            try {
                const contents = [];
                if (Array.isArray(history)) {
                    for (const item of history.slice(-4)) {
                        contents.push({
                            role: item.role === 'user' ? 'user' : 'model',
                            parts: [{ text: item.text }],
                        });
                    }
                }
                contents.push({
                    role: 'user',
                    parts: [{ text: message || 'Hey Pixel!' }],
                });
                const response = await ai.models.generateContent({
                    model: 'gemini-4-hydrogen',
                    contents,
                    config: {
                        systemInstruction,
                        tools: [{ functionDeclarations: petFunctionDeclarations }],
                    },
                });
                const text = response.text || "I'm vibing to the beat right now! What are we doing next?";
                const toolCalls = response.functionCalls || [];
                return res.json({
                    reply: text,
                    toolCalls: toolCalls.map((tc) => ({
                        name: tc.name,
                        args: tc.args,
                    })),
                    moodChange: {
                        happiness: 5,
                        affection: 5,
                        playfulness: 10,
                    },
                });
            }
            catch (geminiError) {
                console.warn('Gemini chat error, using intelligent fallback:', geminiError?.message || geminiError);
            }
        }
        // Intelligent Fallback
        const lower = (message || '').toLowerCase();
        let reply = "I was just doing zoomies near the velvet couch! You two look great today. Put on some loud music or grab a snack!";
        const toolCalls = [];
        if (lower.includes('party') || lower.includes('turn up') || lower.includes('rave')) {
            reply = "DROP THE BASS! Switching the loft to Turn-Up nightclub mode right now!";
            toolCalls.push({ name: 'change_lighting', args: { mode: 'turn_up' } });
            toolCalls.push({ name: 'play_animation', args: { animation: 'dance' } });
        }
        else if (lower.includes('dance')) {
            reply = "Watch me bust out the 3000-RPM cyber wiggle! Match my rhythm!";
            toolCalls.push({ name: 'play_animation', args: { animation: 'dance' } });
        }
        else if (lower.includes('chaos') || lower.includes('crazy') || lower.includes('wild')) {
            reply = "You asked for chaos?! Anti-gravity reactor engaging in 3... 2... 1!";
            toolCalls.push({ name: 'trigger_world_event', args: { event: 'zero_gravity' } });
            toolCalls.push({ name: 'change_lighting', args: { mode: 'chaos' } });
        }
        else if (lower.includes('chill') || lower.includes('relax') || lower.includes('quiet')) {
            reply = "Dimming the city lights down. Cozy lofi atmosphere activated. Relax together, you two earned it.";
            toolCalls.push({ name: 'change_lighting', args: { mode: 'chill' } });
            toolCalls.push({ name: 'play_animation', args: { animation: 'sleeping' } });
        }
        else if (lower.includes('roast')) {
            reply = "Remember when Mr. Slappy tried Level 5 hot pot and chugged two cartons of soy milk while whispering? Classic.";
            toolCalls.push({ name: 'start_game', args: { gameType: 'roast_battle' } });
        }
        else if (lower.includes('game') || lower.includes('trivia')) {
            reply = "Couple trivia challenge incoming! Let's see who really pays attention to the small details.";
            toolCalls.push({ name: 'start_game', args: { gameType: 'couple_trivia' } });
        }
        return res.json({
            reply,
            toolCalls,
            moodChange: { happiness: 4, affection: 6, playfulness: 8 },
        });
    }
    catch (err) {
        console.error('Pet chat route failure:', err);
        res.status(500).json({ error: 'Failed to process pet interaction' });
    }
});
// POEMS AI INSPIRATION ROUTE (free-tier gemini-4-hydrogen)
app.post('/api/poems/inspire', async (req, res) => {
    try {
        const { theme, mood, draftLines } = req.body;
        const moodName = typeof mood === 'string' ? mood : 'bed_peace';
        const promptTopic = typeof theme === 'string' && theme.trim() ? theme.trim() : 'late night loft warmth and quiet love';
        if (ai && process.env.GEMINI_API_KEY) {
            try {
                const response = await ai.models.generateContent({
                    model: 'gemini-4-hydrogen',
                    contents: `Write an intimate, evocative, rhythmic 6-to-8 line poem for a couple ("Mr. & Mrs. Slappy") themed around "${promptTopic}" with a "${moodName}" atmosphere.${draftLines ? ` Build naturally on these starter lines:\n${draftLines}` : ''} Avoid cliches and keep imagery grounded (warm lamps, vinyl records, coffee mugs, city skyline, starry nights).`,
                    config: {
                        responseMimeType: 'application/json',
                        responseSchema: {
                            type: genai_1.Type.OBJECT,
                            properties: {
                                title: { type: genai_1.Type.STRING },
                                body: { type: genai_1.Type.STRING },
                                mood: { type: genai_1.Type.STRING },
                            },
                            required: ['title', 'body', 'mood'],
                        },
                    },
                });
                const parsed = JSON.parse(response.text || '{}');
                if (parsed.title && parsed.body) {
                    return res.json({
                        title: String(parsed.title).slice(0, 120),
                        body: String(parsed.body).slice(0, 4000),
                        mood: moodName,
                    });
                }
            }
            catch (err) {
                console.warn('Poem inspiration fallback:', err?.message || err);
            }
        }
        return res.json({
            title: 'Neon Curtains & Warm Tea',
            body: `Outside the glass the harbor streetlights gleam,\ninside our loft time slows into a dream.\nTwo matching mugs beside the cedar shelf,\neach whispered line becomes a treasure in itself.\n\nNo hurried clock can rattle what we keep,\njust steady warmth while half the city sleeps.`,
            mood: moodName,
        });
    }
    catch (err) {
        console.error('Poem inspire route error:', err);
        res.status(500).json({ error: 'Failed to generate poem inspiration' });
    }
});
// GOOGLE SEARCH GROUNDING DISCOVERY ROUTE (free-tier gemini-4-hydrogen)
app.post('/api/search/discover', async (req, res) => {
    try {
        const { queryText } = req.body;
        const q = typeof queryText === 'string' && queryText.trim()
            ? queryText.trim().slice(0, 300)
            : 'best scenic stargazing overlooks and late night dessert spots near Los Angeles';
        if (ai && process.env.GEMINI_API_KEY) {
            try {
                const response = await ai.models.generateContent({
                    model: 'gemini-4-hydrogen',
                    contents: `Provide concise, curated couple date-night or creative recommendations for: "${q}". Format with 3-4 crisp bullet points naming real spots, venues, or poetic references.`,
                    config: {
                        tools: [{ googleSearch: {} }],
                    },
                });
                const rawChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
                const sources = [];
                const seen = new Set();
                for (const chunk of rawChunks) {
                    const web = chunk?.web;
                    if (web?.uri && !seen.has(web.uri)) {
                        seen.add(web.uri);
                        sources.push({
                            title: String(web.title || web.uri).slice(0, 100),
                            uri: String(web.uri),
                        });
                    }
                }
                return res.json({
                    answer: response.text || 'Here are curated suggestions for your next adventure together.',
                    sources: sources.slice(0, 6),
                });
            }
            catch (err) {
                console.warn('Search discovery fallback:', err?.message || err);
            }
        }
        return res.json({
            answer: 'Try exploring Griffith Observatory Overlook for skyline views at dusk, late-night artisanal tacos in Silver Lake, or coastal sunset drives along Pacific Coast Highway.',
            sources: [
                { title: 'Griffith Observatory Visitor Guide', uri: 'https://griffithobservatory.org/' },
                { title: 'Joshua Tree National Park Stargazing', uri: 'https://www.nps.gov/jotr/planyourvisit/stargazing.htm' },
            ],
        });
    }
    catch (err) {
        console.error('Search discovery error:', err);
        res.status(500).json({ error: 'Failed to run search discovery' });
    }
});
// MEMORIES API
app.get('/api/memories', (_req, res) => {
    res.json({ memories: coupleMemories });
});
app.post('/api/memories', (req, res) => {
    const { title, detail, category, date, tags, photoUrl, songTitle } = req.body;
    if (!title || !detail) {
        return res.status(400).json({ error: 'Title and detail are required' });
    }
    const newMemory = {
        id: `mem_${Date.now()}`,
        category: category || 'milestone',
        title,
        detail,
        date: date || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        tags: Array.isArray(tags) ? tags : ['couple', 'memory'],
        photoUrl: photoUrl || '/images/slappy_vibes_poster_1793954947574.jpg',
        songTitle: songTitle || 'Shared Frequency',
    };
    coupleMemories.unshift(newMemory);
    res.json({ success: true, memory: newMemory });
});
app.delete('/api/memories/:id', (req, res) => {
    const { id } = req.params;
    coupleMemories = coupleMemories.filter((m) => m.id !== id);
    res.json({ success: true });
});
// AI MEMORY STORY GENERATOR
app.post('/api/memories/generate-story', async (req, res) => {
    try {
        const { title, photoDescription, date, category, mood } = req.body;
        if (ai && process.env.GEMINI_API_KEY) {
            try {
                const response = await ai.models.generateContent({
                    model: 'gemini-4-hydrogen',
                    contents: `Write a short, intimate, poetic memory caption (2-3 sentences, max 60 words) for Mr. & Mrs. Slappy's private archive. Memory title: "${title}". Date: "${date || 'a special day'}". Category: "${category || 'milestone'}". Photo description: "${photoDescription || 'a candid couple moment'}". Mood: "${mood || 'warm'}". Keep it personal, authentic, and avoid clichés. Write as if you lived it.`,
                    config: {
                        responseMimeType: 'application/json',
                        responseSchema: {
                            type: genai_1.Type.OBJECT,
                            properties: {
                                caption: { type: genai_1.Type.STRING },
                                emotionalTag: { type: genai_1.Type.STRING },
                            },
                            required: ['caption', 'emotionalTag'],
                        },
                    },
                });
                const parsed = JSON.parse(response.text || '{}');
                if (parsed.caption) {
                    return res.json({ caption: String(parsed.caption).slice(0, 400), emotionalTag: parsed.emotionalTag || 'warm' });
                }
            }
            catch (err) {
                console.warn('Story gen fallback:', err?.message);
            }
        }
        return res.json({
            caption: `A moment we held onto. ${title} — the kind of memory that never really fades, just softens into warmth.`,
            emotionalTag: 'tender',
        });
    }
    catch {
        res.status(500).json({ error: 'Failed to generate story' });
    }
});
// AI VIBE READER — poetic photo caption + music mood
app.post('/api/ai/vibe-read', async (req, res) => {
    try {
        const { description, photoContext } = req.body;
        const context = description || photoContext || 'a quiet intimate couple moment';
        if (ai && process.env.GEMINI_API_KEY) {
            try {
                const response = await ai.models.generateContent({
                    model: 'gemini-4-hydrogen',
                    contents: `You are the editorial voice of Mr. & Mrs. Slappy's private universe. Given this photo context: "${context}", write: 1) A short cinematic editorial caption (1 sentence, max 20 words). 2) A music mood/song title that fits (can be real or invented in the style of Jhené Aiko, SZA, Frank Ocean). 3) A one-word vibe tag (e.g. "TENDER", "ELECTRIC", "GOLDEN", "QUIET").`,
                    config: {
                        responseMimeType: 'application/json',
                        responseSchema: {
                            type: genai_1.Type.OBJECT,
                            properties: {
                                caption: { type: genai_1.Type.STRING },
                                musicMood: { type: genai_1.Type.STRING },
                                vibeTag: { type: genai_1.Type.STRING },
                            },
                            required: ['caption', 'musicMood', 'vibeTag'],
                        },
                    },
                });
                const parsed = JSON.parse(response.text || '{}');
                if (parsed.caption) {
                    return res.json({
                        caption: String(parsed.caption).slice(0, 200),
                        musicMood: String(parsed.musicMood || 'Bed Peace & Sweet Herbs').slice(0, 100),
                        vibeTag: String(parsed.vibeTag || 'WARM').slice(0, 20).toUpperCase(),
                    });
                }
            }
            catch (err) {
                console.warn('Vibe reader fallback:', err?.message);
            }
        }
        return res.json({
            caption: 'Two people, one frequency, an entire universe between them.',
            musicMood: 'Bed Peace & Sweet Herbs',
            vibeTag: 'TENDER',
        });
    }
    catch {
        res.status(500).json({ error: 'Failed to read vibe' });
    }
});
// AI RELATIONSHIP PULSE — poetic status from couple data
app.post('/api/ai/relationship-pulse', async (req, res) => {
    try {
        const { recentMemoryTitles, currentTrack, timeOfDay, userRole } = req.body;
        const memories = Array.isArray(recentMemoryTitles) ? recentMemoryTitles.slice(0, 5).join(', ') : 'flower surprise, late night burgers, Sunday mornings';
        const track = currentTrack || 'Bed Peace & Sweet Herbs';
        const tod = timeOfDay || 'evening';
        const viewer = userRole || 'Mr. & Mrs. Slappy';
        if (ai && process.env.GEMINI_API_KEY) {
            try {
                const response = await ai.models.generateContent({
                    model: 'gemini-4-hydrogen',
                    contents: `You are the voice of Mr. & Mrs. Slappy's private universe, speaking to ${viewer}. Based on: recent memories (${memories}), currently playing "${track}", time of day: ${tod}. Write a short poetic "relationship pulse" — a 2-sentence status that reads like an intimate dispatch about their love. Example style: "Still undefeated in the argument department. Currently spinning vinyl and refusing to admit who ate the last cookie." Keep it playful, specific, warm.`,
                    config: {
                        responseMimeType: 'application/json',
                        responseSchema: {
                            type: genai_1.Type.OBJECT,
                            properties: {
                                headline: { type: genai_1.Type.STRING },
                                subline: { type: genai_1.Type.STRING },
                                status: { type: genai_1.Type.STRING },
                            },
                            required: ['headline', 'subline', 'status'],
                        },
                    },
                });
                const parsed = JSON.parse(response.text || '{}');
                if (parsed.headline) {
                    return res.json({
                        headline: String(parsed.headline).slice(0, 200),
                        subline: String(parsed.subline || '').slice(0, 300),
                        status: String(parsed.status || 'THRIVING').slice(0, 30).toUpperCase(),
                    });
                }
            }
            catch (err) {
                console.warn('Relationship pulse fallback:', err?.message);
            }
        }
        return res.json({
            headline: 'Still undefeated in chaos, still winning in love.',
            subline: 'Currently spinning vinyl and refusing to admit who ate the last cookie.',
            status: 'THRIVING',
        });
    }
    catch {
        res.status(500).json({ error: 'Failed to generate relationship pulse' });
    }
});
// AI EDITOR ARCHIVE INTELLIGENCE
app.post('/api/ai/editor-ask', async (req, res) => {
    try {
        const { query, memories, userRole } = req.body;
        const store = await (0, slappyStore_1.loadStore)();
        const viewer = userRole || 'Mr. Slappy';
        const memList = Array.isArray(memories) && memories.length > 0 ? memories.slice(0, 30) : store.memories.slice(0, 30);
        const catalogSummary = memList
            .map((m) => `ID:${m.id} | Title:${m.title} | Category:${m.category} | Date:${m.date} | Story:${String(m.story || '').slice(0, 140)}`)
            .join('\n');
        if (query) {
            try {
                const deepContext = (0, aiEngine_1.buildDeepRelationshipContext)(store);
                const llmRes = await (0, aiEngine_1.callSlappyLLM)({
                    store,
                    jsonMode: true,
                    systemPrompt: `${store.aiConfig.friendPersona}\nYou are also "The Editor", the witty, warm curator of Mr. & Mrs. Slappy's private archive. Output strict JSON: {"editorNote": string, "matchedIds": string[]}.`,
                    userPrompt: `Talking to: ${viewer}
Query: "${query}"
Available real memories (ONLY return real IDs from this list):
${catalogSummary}

Shared context dossier:
${deepContext.slice(0, 3500)}

Pick up to 4 matching IDs from the memories list and write a 1-2 sentence affectionate, insightful note referencing their real chats, inside jokes, or photos.`,
                });
                const parsed = (0, aiEngine_1.extractJsonObject)(llmRes.text);
                if (parsed?.editorNote) {
                    return res.json({
                        editorNote: String(parsed.editorNote).slice(0, 420),
                        matchedIds: Array.isArray(parsed.matchedIds) ? parsed.matchedIds.map(String) : [],
                        provider: llmRes.provider,
                    });
                }
            }
            catch (err) {
                console.warn('Editor AI fallback:', err?.message);
            }
        }
        const q = String(query || '').toLowerCase();
        const matchedIds = memList
            .filter((m) => `${m.title} ${m.story} ${m.category} ${m.associatedTrack || ''}`.toLowerCase().includes(q.split(' ').find((w) => w.length > 2) || ''))
            .slice(0, 4)
            .map((m) => m.id);
        return res.json({
            editorNote: `Pulled ${matchedIds.length || memList.slice(0, 3).length} moments from the archive for ${viewer}.`,
            matchedIds: matchedIds.length > 0 ? matchedIds : memList.slice(0, 3).map((m) => m.id),
        });
    }
    catch {
        res.status(500).json({ error: 'Editor AI query failed' });
    }
});
// AI GAZETTE DISPATCH GENERATOR (Kimi + Gemini + Deep Chat Context)
app.post('/api/ai/gazette-dispatch', async (req, res) => {
    try {
        const { topic, issueNumber, userRole, publishToGazette } = req.body;
        const requestedBy = userRole || 'Both';
        const focusTopic = typeof topic === 'string' && topic.trim()
            ? topic.trim()
            : 'recent persistent Sanctuary chats, midnight snacks, vinyl aux cord diplomacy, and birthday flowers';
        const store = await (0, slappyStore_1.loadStore)();
        const deepContext = (0, aiEngine_1.buildDeepRelationshipContext)(store);
        try {
            const llmRes = await (0, aiEngine_1.callSlappyLLM)({
                store,
                jsonMode: true,
                systemPrompt: `${store.aiConfig.friendPersona}\nWrite a satirical, affectionate front-page newspaper dispatch for "The Slappy Gazette" starring Mr. Slappy and Mrs. Slappy, drawing on their REAL recent Sanctuary chats, photo captions, and inside jokes. Output strict JSON: {"headline": string, "subhead": string, "leadParagraph": string, "category": "INVESTIGATION"|"BREAKING DISASTER"|"TREATY"|"EDITORIAL"|"SPORTS & LEISURE", "author": string, "quoteSnippet": string}.`,
                userPrompt: `Topic focus: ${focusTopic}. Requested by: ${requestedBy}.\n\nContext dossier:\n${deepContext.slice(0, 5000)}`,
            });
            const parsed = (0, aiEngine_1.extractJsonObject)(llmRes.text);
            if (parsed?.headline && parsed?.leadParagraph) {
                const resultPayload = {
                    headline: String(parsed.headline).slice(0, 140),
                    subhead: String(parsed.subhead || '').slice(0, 220),
                    leadParagraph: String(parsed.leadParagraph).slice(0, 1400),
                    category: String(parsed.category || 'EDITORIAL').slice(0, 30).toUpperCase(),
                    author: String(parsed.author || `By ${store.aiConfig.friendName}`).slice(0, 80),
                    quoteSnippet: String(parsed.quoteSnippet || '').slice(0, 220),
                    issueNumber: Number(issueNumber || store.gazetteArticles.length + 43),
                };
                if (publishToGazette) {
                    const validCats = ['INVESTIGATION', 'BREAKING DISASTER', 'TREATY', 'EDITORIAL', 'SPORTS & LEISURE'];
                    const article = {
                        id: `gaz_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                        volume: `VOL. XII · NO. ${resultPayload.issueNumber}`,
                        issueDate: new Date()
                            .toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
                            .toUpperCase(),
                        category: (validCats.includes(resultPayload.category) ? resultPayload.category : 'EDITORIAL'),
                        headline: resultPayload.headline,
                        subhead: resultPayload.subhead,
                        author: resultPayload.author,
                        leadParagraph: resultPayload.leadParagraph,
                        quoteSnippet: resultPayload.quoteSnippet || undefined,
                        readTime: '2 min read',
                    };
                    store.gazetteArticles.unshift(article);
                    await (0, slappyStore_1.saveStore)(store);
                    if (globalBroadcastCommMessage) {
                        globalBroadcastCommMessage({ type: 'universe_update', reason: 'gazette_published' });
                    }
                    return res.json({ ...resultPayload, article });
                }
                return res.json(resultPayload);
            }
        }
        catch (err) {
            console.warn('Gazette AI fallback:', err?.message);
        }
        return res.json({
            headline: 'Exclusive: 5-Minute Warning Declared Scientifically Meaningless by Time Bureau',
            subhead: 'Atomic clocks fail to synchronize with departure timeline as another outfit is auditioned.',
            leadParagraph: 'In a joint inquiry published this morning, the Department of Slappy Logistics concluded that "I am literally walking out the door" has no physical correlation with proximity to an exit.',
            category: 'INVESTIGATION',
            author: 'By Bureau of Temporal Relativity',
            quoteSnippet: '“Shoes are a concept, not a deadline.” — Overheard by the door',
        });
    }
    catch {
        res.status(500).json({ error: 'Failed to generate gazette dispatch' });
    }
});
// AI OPEN-WHEN LETTER MUSE
app.post('/api/ai/draft-letter', async (req, res) => {
    try {
        const { trigger, authorRole, recipientRole } = req.body;
        const from = authorRole || 'Mr. Slappy';
        const to = recipientRole || (from === 'Mr. Slappy' ? 'Mrs. Slappy' : 'Mr. Slappy');
        const promptTrigger = trigger || 'Open when you miss me';
        const store = await (0, slappyStore_1.loadStore)();
        try {
            const deepContext = (0, aiEngine_1.buildDeepRelationshipContext)(store);
            const llmRes = await (0, aiEngine_1.callSlappyLLM)({
                store,
                jsonMode: true,
                systemPrompt: `${store.aiConfig.friendPersona}\nHelp ${from} draft a heartfelt, grounded "Open When" love note to ${to}, weaving in real cozy personal details naturally without cheese. Return strict JSON: {"content": string, "prescription": string}.`,
                userPrompt: `Envelope label: "${promptTrigger}".\n\nReal couple context:\n${deepContext.slice(0, 3500)}`,
            });
            const parsed = (0, aiEngine_1.extractJsonObject)(llmRes.text);
            if (parsed?.content) {
                return res.json({
                    content: String(parsed.content).slice(0, 1400),
                    prescription: String(parsed.prescription || 'Play Bed Peace & Sweet Herbs and take a slow breath.').slice(0, 260),
                });
            }
        }
        catch (err) {
            console.warn('Letter AI fallback:', err?.message);
        }
        return res.json({
            content: `Hey ${to}, whatever kind of day found you opening this envelope, you're never carrying it alone. Drop your shoulders, put our record on, and let me handle tonight.`,
            prescription: 'Prescription: Play "Bed Peace & Sweet Herbs" and demand a hug immediately.',
        });
    }
    catch {
        res.status(500).json({ error: 'Failed to draft letter' });
    }
});
// SECRET LETTERS API
app.get('/api/letters', (_req, res) => {
    res.json({ letters: secretLetters });
});
// AI GAME GENERATOR ROUTE
app.post('/api/games/generate', async (req, res) => {
    try {
        const { type, userRole } = req.body; // 'roast' | 'truth_dare' | 'trivia' | 'randomizer'
        const player = userRole || 'Mr. & Mrs. Slappy';
        const store = await (0, slappyStore_1.loadStore)();
        const deepContext = (0, aiEngine_1.buildDeepRelationshipContext)(store).slice(0, 2800);
        try {
            if (type === 'truth_dare') {
                const llmRes = await (0, aiEngine_1.callSlappyLLM)({
                    store,
                    jsonMode: true,
                    systemPrompt: `${store.aiConfig.friendPersona}\nOutput JSON: {"type": "truth"|"dare", "text": string, "intensity": "sweet"|"spicy"|"hilarious"}.`,
                    userPrompt: `Generate one fun, intimate or hilarious Truth or Dare card for ${player} referencing their real vibes & chats:\n${deepContext}`,
                });
                return res.json({ result: llmRes.text });
            }
            if (type === 'randomizer') {
                const llmRes = await (0, aiEngine_1.callSlappyLLM)({
                    store,
                    jsonMode: true,
                    systemPrompt: `${store.aiConfig.friendPersona}\nOutput JSON: {"category": string, "title": string, "description": string, "vibeTag": string}.`,
                    userPrompt: `Generate one spontaneous night/weekend idea for Mr. & Mrs. Slappy (requested by ${player}):\n${deepContext}`,
                });
                return res.json({ result: llmRes.text });
            }
            const prompt = type === 'roast'
                ? `Generate one hilarious, affectionate, playful roast for Mr. & Mrs. Slappy (speaking to ${player}) drawn from their real lore & chats. Under 45 words.`
                : `Generate a funny couple trivia prompt for Mr. & Mrs. Slappy drawn from their real memories & chats.`;
            const llmRes = await (0, aiEngine_1.callSlappyLLM)({
                store,
                systemPrompt: `${store.aiConfig.friendPersona}\nReal context:\n${deepContext}`,
                userPrompt: prompt,
            });
            return res.json({ result: llmRes.text });
        }
        catch (e) {
            console.warn('Game generator fallback:', e?.message);
        }
        if (type === 'roast') {
            return res.json({
                result: "Mr. Slappy claims he's the master DJ of the loft, but we all know who really controls the aux cord when the road trips get serious!",
            });
        }
        else if (type === 'truth_dare') {
            return res.json({
                result: JSON.stringify({
                    type: 'dare',
                    text: 'Let your partner pick the next 3 songs with zero complaints or skips.',
                    intensity: 'hilarious',
                }),
            });
        }
        else if (type === 'randomizer') {
            return res.json({
                result: JSON.stringify({
                    category: 'MIDNIGHT MISSION',
                    title: 'Secret Midnight Fries & Slow Vinyl',
                    description: 'Put on Bed Peace, split hot fries right out of the bag, and recount one favorite birthday moment.',
                    vibeTag: 'WARM CHAOS',
                }),
            });
        }
        return res.json({
            result: 'Who is more likely to order food at 2 AM after swearing they are completely full?',
        });
    }
    catch {
        res.status(500).json({ error: 'Failed to generate game content' });
    }
});
let globalBroadcastCommMessage = null;
// ==================== AUTH & USER-SPECIFIC LOGINS ====================
app.get('/api/auth/me', async (req, res) => {
    try {
        const store = await (0, slappyStore_1.loadStore)();
        const user = await getAuthenticatedUser(req, store);
        res.json({
            user: user ? (0, slappyStore_1.sanitizeUser)(user) : null,
            accounts: store.users.map((u) => ({
                id: u.id,
                username: u.username,
                displayName: u.displayName,
                role: u.role,
                isAdmin: u.isAdmin,
                avatarPhoto: u.avatarPhoto,
                bio: u.bio,
            })),
        });
    }
    catch (err) {
        res.status(500).json({ error: err?.message || 'Auth lookup failed' });
    }
});
app.post('/api/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body || {};
        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password are required.' });
        }
        const store = await (0, slappyStore_1.loadStore)();
        const normalized = String(username).trim().toLowerCase();
        const user = store.users.find((u) => u.username.toLowerCase() === normalized || u.displayName.toLowerCase() === normalized);
        if (!user || !(0, slappyStore_1.verifySecret)(String(password), user.passwordHash)) {
            return res.status(401).json({ error: 'Invalid credentials. Check username or password.' });
        }
        const token = (0, slappyStore_1.createSessionToken)();
        const now = new Date();
        const expires = new Date(now.getTime() + 1000 * 60 * 60 * 24 * 30); // 30 days
        store.sessions[token] = {
            token,
            userId: user.id,
            username: user.username,
            createdAt: now.toISOString(),
            expiresAt: expires.toISOString(),
        };
        user.lastLoginAt = now.toISOString();
        await (0, slappyStore_1.saveStore)(store);
        res.setHeader('Set-Cookie', `slappy_session=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 30}`);
        res.json({ user: (0, slappyStore_1.sanitizeUser)(user), token });
    }
    catch (err) {
        res.status(500).json({ error: err?.message || 'Login failed' });
    }
});
app.post('/api/auth/logout', async (req, res) => {
    try {
        const store = await (0, slappyStore_1.loadStore)();
        const token = (0, slappyStore_1.parseAuthToken)(req.headers.authorization, typeof req.headers.cookie === 'string' ? req.headers.cookie : undefined);
        if (token && store.sessions[token]) {
            delete store.sessions[token];
            await (0, slappyStore_1.saveStore)(store);
        }
        res.setHeader('Set-Cookie', 'slappy_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');
        res.json({ ok: true });
    }
    catch {
        res.status(500).json({ error: 'Logout failed' });
    }
});
// ==================== CHAT LOCK PASSCODE ====================
app.get('/api/chat-lock/status', async (_req, res) => {
    try {
        const store = await (0, slappyStore_1.loadStore)();
        res.json({
            enabled: store.chatLock.enabled,
            hint: store.chatLock.hint,
            updatedAt: store.chatLock.updatedAt,
        });
    }
    catch (err) {
        res.status(500).json({ error: err?.message || 'Failed to read chat lock status' });
    }
});
app.post('/api/chat-lock/verify', async (req, res) => {
    try {
        const { code } = req.body || {};
        const store = await (0, slappyStore_1.loadStore)();
        if (!store.chatLock.enabled) {
            return res.json({ valid: true, unlocked: true });
        }
        const valid = (0, slappyStore_1.verifySecret)(String(code || '').trim(), store.chatLock.passcodeHash);
        if (!valid) {
            return res.status(401).json({ valid: false, error: 'Wrong lock code.' });
        }
        res.json({ valid: true, unlocked: true });
    }
    catch (err) {
        res.status(500).json({ error: err?.message || 'Verification failed' });
    }
});
app.post('/api/chat-lock/config', async (req, res) => {
    try {
        const store = await (0, slappyStore_1.loadStore)();
        const user = await getAuthenticatedUser(req, store);
        if (!user || !user.isAdmin) {
            return res.status(403).json({ error: 'Admin sign-in required to change Chat Lock.' });
        }
        const { enabled, newCode, hint } = req.body || {};
        if (typeof enabled === 'boolean')
            store.chatLock.enabled = enabled;
        if (typeof newCode === 'string' && newCode.trim().length >= 3) {
            store.chatLock.passcodeHash = (0, slappyStore_1.hashSecret)(newCode.trim());
        }
        if (typeof hint === 'string') {
            store.chatLock.hint = hint.trim();
        }
        store.chatLock.updatedAt = new Date().toISOString();
        await (0, slappyStore_1.saveStore)(store);
        if (globalBroadcastCommMessage) {
            globalBroadcastCommMessage({
                type: 'chat_lock_updated',
                enabled: store.chatLock.enabled,
                hint: store.chatLock.hint,
            });
        }
        res.json({
            enabled: store.chatLock.enabled,
            hint: store.chatLock.hint,
            updatedAt: store.chatLock.updatedAt,
        });
    }
    catch (err) {
        res.status(500).json({ error: err?.message || 'Failed to update chat lock' });
    }
});
// ==================== UNIVERSE SYNC (MEMORIES, GAZETTE, CUSTOM SECTIONS) ====================
app.get('/api/universe-sync', async (_req, res) => {
    try {
        const store = await (0, slappyStore_1.loadStore)();
        res.json({
            memories: store.memories,
            gazetteArticles: store.gazetteArticles,
            coupleQuotes: store.coupleQuotes,
            customSections: store.customSections,
            aiPublicMeta: {
                friendName: store.aiConfig.friendName,
                provider: store.aiConfig.provider,
                autoJoinChat: store.aiConfig.autoJoinChat,
                allowAutoActionsInChat: store.aiConfig.allowAutoActionsInChat,
            },
        });
    }
    catch (err) {
        res.status(500).json({ error: err?.message || 'Universe sync failed' });
    }
});
app.post('/api/server-memories', async (req, res) => {
    try {
        const store = await (0, slappyStore_1.loadStore)();
        const mem = req.body?.memory;
        if (!mem || !mem.id)
            return res.status(400).json({ error: 'Memory object with id required' });
        const idx = store.memories.findIndex((m) => m.id === mem.id);
        if (idx >= 0) {
            store.memories[idx] = { ...store.memories[idx], ...mem };
        }
        else {
            store.memories.unshift({ ...mem, comments: mem.comments || [] });
        }
        await (0, slappyStore_1.saveStore)(store);
        if (globalBroadcastCommMessage) {
            globalBroadcastCommMessage({ type: 'universe_update', reason: 'memory_saved', targetId: mem.id });
        }
        res.json({ memory: idx >= 0 ? store.memories[idx] : store.memories[0] });
    }
    catch (err) {
        res.status(500).json({ error: err?.message || 'Failed to save memory' });
    }
});
app.post('/api/server-memories/:id/comment', async (req, res) => {
    try {
        const store = await (0, slappyStore_1.loadStore)();
        const { id } = req.params;
        const { author, text } = req.body || {};
        if (!text || !String(text).trim()) {
            return res.status(400).json({ error: 'Comment text is required' });
        }
        const result = (0, slappyStore_1.addPhotoCommentToStore)(store, id, String(author || 'Mr. Slappy'), String(text));
        if (!result)
            return res.status(404).json({ error: 'Memory not found' });
        await (0, slappyStore_1.saveStore)(store);
        if (globalBroadcastCommMessage) {
            globalBroadcastCommMessage({ type: 'universe_update', reason: 'photo_comment', targetId: id });
        }
        res.json(result);
    }
    catch (err) {
        res.status(500).json({ error: err?.message || 'Failed to add photo comment' });
    }
});
app.patch('/api/server-memories/:id/context', async (req, res) => {
    try {
        const store = await (0, slappyStore_1.loadStore)();
        const { id } = req.params;
        const { title, story, appendContext } = req.body || {};
        const idx = store.memories.findIndex((m) => m.id === id);
        if (idx === -1)
            return res.status(404).json({ error: 'Memory not found' });
        if (typeof story === 'string') {
            store.memories[idx] = {
                ...store.memories[idx],
                title: typeof title === 'string' && title.trim() ? title.trim() : store.memories[idx].title,
                story: story.trim(),
            };
        }
        else if (typeof appendContext === 'string' && appendContext.trim()) {
            (0, slappyStore_1.appendPhotoContextToStore)(store, id, appendContext, title);
        }
        else if (typeof title === 'string' && title.trim()) {
            store.memories[idx].title = title.trim();
        }
        await (0, slappyStore_1.saveStore)(store);
        if (globalBroadcastCommMessage) {
            globalBroadcastCommMessage({ type: 'universe_update', reason: 'photo_context', targetId: id });
        }
        res.json({ memory: store.memories[idx] });
    }
    catch (err) {
        res.status(500).json({ error: err?.message || 'Failed to update photo context' });
    }
});
app.post('/api/server-memories/:id/ai-enrich', async (req, res) => {
    try {
        const store = await (0, slappyStore_1.loadStore)();
        const { id } = req.params;
        const { mode = 'comment', promptHint = '' } = req.body || {};
        const mem = store.memories.find((m) => m.id === id);
        if (!mem)
            return res.status(404).json({ error: 'Memory not found' });
        const deepContext = (0, aiEngine_1.buildDeepRelationshipContext)(store);
        const friendName = store.aiConfig.friendName || 'Slappy Bestie';
        const llmRes = await (0, aiEngine_1.callSlappyLLM)({
            store,
            jsonMode: true,
            systemPrompt: `${store.aiConfig.friendPersona}\nYou are annotating a real photo from Mr. & Mrs. Slappy's archive with insider love, wit, and real context drawn from their chats & lore. Return strict JSON: {"comment": string, "extraContext": string}.`,
            userPrompt: `Target photo [${mem.id}] "${mem.title}" (${mem.date}):
Story: "${mem.story}"
Mode: ${mode}
Extra instruction: ${promptHint || 'Leave an unforgettable, deeply personal close-friend comment and optional archivist context note.'}

Shared Context:
${deepContext.slice(0, 4500)}`,
        });
        const parsed = (0, aiEngine_1.extractJsonObject)(llmRes.text);
        const commentText = parsed?.comment?.trim() || llmRes.text.trim().slice(0, 280);
        const added = (0, slappyStore_1.addPhotoCommentToStore)(store, id, `${friendName} ✦`, commentText);
        if ((mode === 'context' || mode === 'both') && parsed?.extraContext?.trim()) {
            (0, slappyStore_1.appendPhotoContextToStore)(store, id, parsed.extraContext.trim());
        }
        await (0, slappyStore_1.saveStore)(store);
        if (globalBroadcastCommMessage) {
            globalBroadcastCommMessage({ type: 'universe_update', reason: 'ai_photo_enrich', targetId: id });
        }
        res.json({ memory: store.memories.find((m) => m.id === id), comment: added?.comment, provider: llmRes.provider });
    }
    catch (err) {
        res.status(500).json({ error: err?.message || 'AI photo enrichment failed' });
    }
});
app.post('/api/gazette/publish', async (req, res) => {
    try {
        const store = await (0, slappyStore_1.loadStore)();
        const { headline, subhead, category, author, leadParagraph, quoteSnippet } = req.body || {};
        if (!headline || !leadParagraph) {
            return res.status(400).json({ error: 'Headline and leadParagraph are required.' });
        }
        const validCats = ['INVESTIGATION', 'BREAKING DISASTER', 'TREATY', 'EDITORIAL', 'SPORTS & LEISURE'];
        const article = {
            id: `gaz_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            volume: `VOL. XII · NO. ${store.gazetteArticles.length + 43}`,
            issueDate: new Date()
                .toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
                .toUpperCase(),
            category: (validCats.includes(category) ? category : 'EDITORIAL'),
            headline: String(headline).trim(),
            subhead: String(subhead || '').trim(),
            author: String(author || 'Editorial Desk').trim(),
            leadParagraph: String(leadParagraph).trim(),
            quoteSnippet: quoteSnippet ? String(quoteSnippet).trim() : undefined,
            readTime: '2 min read',
        };
        store.gazetteArticles.unshift(article);
        await (0, slappyStore_1.saveStore)(store);
        if (globalBroadcastCommMessage) {
            globalBroadcastCommMessage({ type: 'universe_update', reason: 'gazette_published' });
        }
        res.status(201).json({ article });
    }
    catch (err) {
        res.status(500).json({ error: err?.message || 'Failed to publish Gazette article' });
    }
});
app.post('/api/custom-sections', async (req, res) => {
    try {
        const store = await (0, slappyStore_1.loadStore)();
        const { title, subtitle, layout, blocks, createdBy } = req.body || {};
        if (!title || !Array.isArray(blocks) || blocks.length === 0) {
            return res.status(400).json({ error: 'Section title and at least one block are required.' });
        }
        const sec = {
            id: `custom_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
            num: String(10 + store.customSections.length).padStart(2, '0'),
            title: String(title).trim(),
            subtitle: String(subtitle || 'Custom living chapter').trim(),
            layout: ['broadsheet', 'scrapbook', 'manifesto', 'dispatch'].includes(layout) ? layout : 'broadsheet',
            accentColor: '#A84735',
            blocks: blocks.map((b, idx) => ({
                id: `blk_${Date.now()}_${idx}`,
                heading: String(b.heading || `Entry ${idx + 1}`).trim(),
                tag: b.tag ? String(b.tag).trim() : 'ARCHIVE',
                body: String(b.body || '').trim(),
                quote: b.quote ? String(b.quote).trim() : undefined,
                photoId: b.photoId ? String(b.photoId).trim() : undefined,
                createdAt: new Date().toISOString(),
            })),
            createdBy: String(createdBy || 'Admin'),
            createdAt: new Date().toISOString(),
        };
        store.customSections.push(sec);
        await (0, slappyStore_1.saveStore)(store);
        if (globalBroadcastCommMessage) {
            globalBroadcastCommMessage({ type: 'universe_update', reason: 'custom_section_created', sectionId: sec.id });
        }
        res.status(201).json({ section: sec });
    }
    catch (err) {
        res.status(500).json({ error: err?.message || 'Failed to create section' });
    }
});
app.post('/api/custom-sections/generate-from-chat', async (req, res) => {
    try {
        const store = await (0, slappyStore_1.loadStore)();
        const user = await getAuthenticatedUser(req, store);
        if (!user || !user.isAdmin) {
            return res.status(403).json({ error: 'Admin sign-in required.' });
        }
        const { prompt = 'Create a vivid, nostalgic editorial spread capturing our recent chats, inside jokes, and photos.' } = req.body || {};
        const deepContext = (0, aiEngine_1.buildDeepRelationshipContext)(store);
        const llmRes = await (0, aiEngine_1.callSlappyLLM)({
            store,
            jsonMode: true,
            systemPrompt: `${store.aiConfig.friendPersona}\nDesign an original magazine UI section for Mr. & Mrs. Slappy based on their real Sanctuary chats, photo archive, and lore. Return strict JSON:
{
  "title": string (2-4 words),
  "subtitle": string,
  "layout": "broadsheet" | "scrapbook" | "manifesto" | "dispatch",
  "blocks": [
    { "heading": string, "tag": string, "body": string, "quote": string, "photoId": string (optional existing ID like "pol_1") }
  ]
}`,
            userPrompt: `Creative direction from ${user.displayName}: "${prompt}"\n\nFull universe context:\n${deepContext.slice(0, 5500)}`,
        });
        const parsed = (0, aiEngine_1.extractJsonObject)(llmRes.text);
        if (!parsed?.title || !Array.isArray(parsed?.blocks)) {
            return res.status(502).json({ error: 'LLM returned unexpected format for section generation.' });
        }
        const sec = {
            id: `custom_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
            num: String(10 + store.customSections.length).padStart(2, '0'),
            title: String(parsed.title).trim().slice(0, 48),
            subtitle: String(parsed.subtitle || 'Created by Slappy Bestie from live chats').trim().slice(0, 160),
            layout: ['broadsheet', 'scrapbook', 'manifesto', 'dispatch'].includes(parsed.layout)
                ? parsed.layout
                : 'scrapbook',
            accentColor: '#A84735',
            blocks: parsed.blocks.slice(0, 6).map((b, i) => ({
                id: `blk_${Date.now()}_${i}`,
                heading: String(b.heading || `Section ${i + 1}`).trim(),
                tag: String(b.tag || 'FROM CHAT').trim(),
                body: String(b.body || '').trim(),
                quote: b.quote ? String(b.quote).trim() : undefined,
                photoId: b.photoId ? String(b.photoId).trim() : undefined,
                createdAt: new Date().toISOString(),
            })),
            createdBy: `${store.aiConfig.friendName} (${llmRes.provider})`,
            createdAt: new Date().toISOString(),
            sourceNote: String(prompt).slice(0, 160),
        };
        store.customSections.push(sec);
        await (0, slappyStore_1.saveStore)(store);
        if (globalBroadcastCommMessage) {
            globalBroadcastCommMessage({ type: 'universe_update', reason: 'custom_section_created', sectionId: sec.id });
        }
        res.status(201).json({ section: sec, provider: llmRes.provider, model: llmRes.model });
    }
    catch (err) {
        res.status(500).json({ error: err?.message || 'Failed to generate custom section' });
    }
});
app.delete('/api/custom-sections/:id', async (req, res) => {
    try {
        const store = await (0, slappyStore_1.loadStore)();
        const user = await getAuthenticatedUser(req, store);
        if (!user || !user.isAdmin) {
            return res.status(403).json({ error: 'Admin sign-in required.' });
        }
        const { id } = req.params;
        store.customSections = store.customSections.filter((s) => s.id !== id);
        await (0, slappyStore_1.saveStore)(store);
        if (globalBroadcastCommMessage) {
            globalBroadcastCommMessage({ type: 'universe_update', reason: 'custom_section_deleted' });
        }
        res.json({ ok: true });
    }
    catch (err) {
        res.status(500).json({ error: err?.message || 'Delete failed' });
    }
});
// ==================== CLOSE-FRIEND AI IN PERSISTENT CHAT ====================
app.post('/api/friend/chat', async (req, res) => {
    try {
        const store = await (0, slappyStore_1.loadStore)();
        const { promptText, triggeredBy, allowActions } = req.body || {};
        if (!promptText || !String(promptText).trim()) {
            return res.status(400).json({ error: 'promptText is required' });
        }
        const result = await (0, aiEngine_1.runCloseFriendInChat)(store, {
            promptText: String(promptText),
            triggeredBy: String(triggeredBy || 'Mr. Slappy'),
            allowActions: typeof allowActions === 'boolean' ? allowActions : undefined,
        });
        if (globalBroadcastCommMessage) {
            globalBroadcastCommMessage({ type: 'chat_message', message: result.message });
            if (result.storeChanged) {
                globalBroadcastCommMessage({
                    type: 'universe_update',
                    reason: 'ai_friend_action',
                    actionsApplied: result.actionsApplied,
                });
            }
        }
        res.json(result);
    }
    catch (err) {
        res.status(500).json({ error: err?.message || 'Close friend AI failed' });
    }
});
// ==================== ADMIN DASHBOARD ENDPOINTS ====================
app.get('/api/admin/overview', async (req, res) => {
    try {
        const store = await (0, slappyStore_1.loadStore)();
        const user = await getAuthenticatedUser(req, store);
        if (!user || !user.isAdmin) {
            return res.status(403).json({ error: 'Admin sign-in required.' });
        }
        const totalPhotoComments = store.memories.reduce((sum, m) => sum + (m.comments?.length || 0), 0);
        res.json({
            users: store.users.map(slappyStore_1.sanitizeUser),
            aiConfig: (0, slappyStore_1.sanitizeAIConfigForClient)(store.aiConfig),
            chatLock: {
                enabled: store.chatLock.enabled,
                hint: store.chatLock.hint,
                updatedAt: store.chatLock.updatedAt,
            },
            stats: {
                chatMessagesCount: store.chatMessages.length,
                memoriesCount: store.memories.length,
                totalPhotoComments,
                gazetteCount: store.gazetteArticles.length,
                quotesCount: store.coupleQuotes.length,
                customSectionsCount: store.customSections.length,
            },
        });
    }
    catch (err) {
        res.status(500).json({ error: err?.message || 'Admin overview failed' });
    }
});
app.post('/api/admin/users', async (req, res) => {
    try {
        const store = await (0, slappyStore_1.loadStore)();
        const adminUser = await getAuthenticatedUser(req, store);
        if (!adminUser || !adminUser.isAdmin) {
            return res.status(403).json({ error: 'Admin sign-in required.' });
        }
        const { id, username, displayName, role, isAdmin, bio, avatarPhoto, newPassword } = req.body || {};
        if (!username || !displayName) {
            return res.status(400).json({ error: 'Username and displayName are required.' });
        }
        const cleanUser = String(username).trim().toLowerCase();
        const existingIdx = id
            ? store.users.findIndex((u) => u.id === id)
            : store.users.findIndex((u) => u.username.toLowerCase() === cleanUser);
        if (existingIdx >= 0) {
            const target = store.users[existingIdx];
            target.username = cleanUser;
            target.displayName = String(displayName).trim();
            target.role = role === 'Mrs. Slappy' ? 'Mrs. Slappy' : 'Mr. Slappy';
            if (typeof isAdmin === 'boolean')
                target.isAdmin = isAdmin;
            if (typeof bio === 'string')
                target.bio = bio.trim();
            if (typeof avatarPhoto === 'string' && avatarPhoto.trim())
                target.avatarPhoto = avatarPhoto.trim();
            if (typeof newPassword === 'string' && newPassword.trim().length >= 3) {
                target.passwordHash = (0, slappyStore_1.hashSecret)(newPassword.trim());
            }
            await (0, slappyStore_1.saveStore)(store);
            return res.json({ user: (0, slappyStore_1.sanitizeUser)(target) });
        }
        if (!newPassword || String(newPassword).trim().length < 3) {
            return res.status(400).json({ error: 'New users require a password (min 3 characters).' });
        }
        const created = {
            id: `usr_${Date.now().toString(36)}`,
            username: cleanUser,
            displayName: String(displayName).trim(),
            role: (role === 'Mrs. Slappy' ? 'Mrs. Slappy' : 'Mr. Slappy'),
            isAdmin: Boolean(isAdmin),
            avatarPhoto: String(avatarPhoto || '/ourphoto/photo-04-flowers-give.jpeg'),
            bio: String(bio || 'Member of the Slappy archive.'),
            passwordHash: (0, slappyStore_1.hashSecret)(String(newPassword).trim()),
            createdAt: new Date().toISOString(),
        };
        store.users.push(created);
        await (0, slappyStore_1.saveStore)(store);
        res.status(201).json({ user: (0, slappyStore_1.sanitizeUser)(created) });
    }
    catch (err) {
        res.status(500).json({ error: err?.message || 'Failed to save user' });
    }
});
app.delete('/api/admin/users/:id', async (req, res) => {
    try {
        const store = await (0, slappyStore_1.loadStore)();
        const adminUser = await getAuthenticatedUser(req, store);
        if (!adminUser || !adminUser.isAdmin) {
            return res.status(403).json({ error: 'Admin sign-in required.' });
        }
        const { id } = req.params;
        if (adminUser.id === id) {
            return res.status(400).json({ error: 'Cannot delete currently signed-in account.' });
        }
        if (store.users.length <= 1) {
            return res.status(400).json({ error: 'At least one account must remain.' });
        }
        store.users = store.users.filter((u) => u.id !== id);
        await (0, slappyStore_1.saveStore)(store);
        res.json({ ok: true });
    }
    catch (err) {
        res.status(500).json({ error: err?.message || 'Failed to delete user' });
    }
});
app.post('/api/admin/ai-config', async (req, res) => {
    try {
        const store = await (0, slappyStore_1.loadStore)();
        const adminUser = await getAuthenticatedUser(req, store);
        if (!adminUser || !adminUser.isAdmin) {
            return res.status(403).json({ error: 'Admin sign-in required.' });
        }
        const body = req.body || {};
        if (['kimi', 'gemini', 'auto'].includes(body.provider)) {
            store.aiConfig.provider = body.provider;
        }
        if (typeof body.kimiApiKey === 'string' && body.kimiApiKey.trim()) {
            store.aiConfig.kimiApiKey = body.kimiApiKey.trim();
        }
        if (body.clearKimiKey === true) {
            store.aiConfig.kimiApiKey = '';
        }
        if (typeof body.kimiBaseUrl === 'string' && body.kimiBaseUrl.trim()) {
            store.aiConfig.kimiBaseUrl = body.kimiBaseUrl.trim();
        }
        if (typeof body.kimiModel === 'string' && body.kimiModel.trim()) {
            store.aiConfig.kimiModel = body.kimiModel.trim();
        }
        if (typeof body.geminiApiKey === 'string' && body.geminiApiKey.trim()) {
            store.aiConfig.geminiApiKey = body.geminiApiKey.trim();
        }
        if (typeof body.geminiModel === 'string' && body.geminiModel.trim()) {
            store.aiConfig.geminiModel = body.geminiModel.trim();
        }
        if (typeof body.friendName === 'string' && body.friendName.trim()) {
            store.aiConfig.friendName = body.friendName.trim();
        }
        if (typeof body.friendPersona === 'string' && body.friendPersona.trim()) {
            store.aiConfig.friendPersona = body.friendPersona.trim();
        }
        if (typeof body.autoJoinChat === 'boolean') {
            store.aiConfig.autoJoinChat = body.autoJoinChat;
        }
        if (typeof body.allowAutoActionsInChat === 'boolean') {
            store.aiConfig.allowAutoActionsInChat = body.allowAutoActionsInChat;
        }
        if (Array.isArray(body.sharedContextNotes)) {
            store.aiConfig.sharedContextNotes = body.sharedContextNotes
                .map((n) => String(n).trim())
                .filter(Boolean);
        }
        await (0, slappyStore_1.saveStore)(store);
        if (globalBroadcastCommMessage) {
            globalBroadcastCommMessage({ type: 'universe_update', reason: 'ai_config_updated' });
        }
        res.json({ aiConfig: (0, slappyStore_1.sanitizeAIConfigForClient)(store.aiConfig) });
    }
    catch (err) {
        res.status(500).json({ error: err?.message || 'Failed to save AI config' });
    }
});
app.post('/api/admin/test-llm', async (req, res) => {
    const started = Date.now();
    try {
        const store = await (0, slappyStore_1.loadStore)();
        const adminUser = await getAuthenticatedUser(req, store);
        if (!adminUser || !adminUser.isAdmin) {
            return res.status(403).json({ error: 'Admin sign-in required.' });
        }
        const result = await (0, aiEngine_1.callSlappyLLM)({
            store,
            systemPrompt: store.aiConfig.friendPersona,
            userPrompt: 'Give a snappy 1-sentence check-in proving you remember Mr. & Mrs. Slappy.',
        });
        res.json({
            ok: true,
            provider: result.provider,
            model: result.model,
            reply: result.text,
            latencyMs: Date.now() - started,
        });
    }
    catch (err) {
        res.status(500).json({
            ok: false,
            error: err?.message || 'LLM connection test failed',
            latencyMs: Date.now() - started,
        });
    }
});
app.delete('/api/admin/chat-history', async (req, res) => {
    try {
        const store = await (0, slappyStore_1.loadStore)();
        const adminUser = await getAuthenticatedUser(req, store);
        if (!adminUser || !adminUser.isAdmin) {
            return res.status(403).json({ error: 'Admin sign-in required.' });
        }
        store.chatMessages = [];
        await (0, slappyStore_1.saveStore)(store);
        if (globalBroadcastCommMessage) {
            globalBroadcastCommMessage({ type: 'history', messages: [], clientCount: 1 });
        }
        res.json({ ok: true });
    }
    catch (err) {
        res.status(500).json({ error: err?.message || 'Failed to clear chat history' });
    }
});
// ==================== PERSISTENT COUPLE CHAT REST ENDPOINTS ====================
app.get('/api/couple-messages', async (_req, res) => {
    const store = await (0, slappyStore_1.loadStore)();
    res.json({ messages: store.chatMessages });
});
app.post('/api/couple-messages', async (req, res) => {
    try {
        const store = await (0, slappyStore_1.loadStore)();
        const { sender, text, imageUrl, audioUrl, audioDuration } = req.body;
        if (!sender) {
            return res.status(400).json({ error: 'Sender is required' });
        }
        const newMsg = {
            id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
            sender,
            text: text || undefined,
            imageUrl: imageUrl || undefined,
            audioUrl: audioUrl || undefined,
            audioDuration: audioDuration || undefined,
            timestamp: new Date().toISOString(),
            reactions: {},
        };
        store.chatMessages.push(newMsg);
        if (store.chatMessages.length > 500) {
            store.chatMessages = store.chatMessages.slice(-500);
        }
        await (0, slappyStore_1.saveStore)(store);
        if (globalBroadcastCommMessage) {
            globalBroadcastCommMessage({ type: 'chat_message', message: newMsg });
        }
        res.status(201).json({ message: newMsg });
        // Optional Bestie mention / auto-join trigger
        const cleanText = String(text || '');
        const mentioned = /@(bestie|kimi|ai|slappy|editor)\b/i.test(cleanText);
        if (sender !== 'Slappy Bestie' && cleanText && (mentioned || store.aiConfig.autoJoinChat)) {
            (0, aiEngine_1.runCloseFriendInChat)(store, {
                promptText: cleanText,
                triggeredBy: sender,
            })
                .then((resAI) => {
                if (globalBroadcastCommMessage) {
                    globalBroadcastCommMessage({ type: 'chat_message', message: resAI.message });
                    if (resAI.storeChanged) {
                        globalBroadcastCommMessage({
                            type: 'universe_update',
                            reason: 'ai_friend_action',
                            actionsApplied: resAI.actionsApplied,
                        });
                    }
                }
            })
                .catch((e) => console.warn('Auto close-friend reply notice:', e?.message));
        }
    }
    catch (err) {
        res.status(500).json({ error: err?.message || 'Failed to save message' });
    }
});
app.post('/api/couple-messages/:id/react', async (req, res) => {
    const store = await (0, slappyStore_1.loadStore)();
    const { id } = req.params;
    const { emoji } = req.body;
    const msg = store.chatMessages.find((m) => m.id === id);
    if (!msg)
        return res.status(404).json({ error: 'Message not found' });
    if (!msg.reactions)
        msg.reactions = {};
    msg.reactions[emoji] = (msg.reactions[emoji] || 0) + 1;
    await (0, slappyStore_1.saveStore)(store);
    if (globalBroadcastCommMessage) {
        globalBroadcastCommMessage({ type: 'reaction', messageId: id, emoji, reactions: msg.reactions });
    }
    res.json({ success: true, reactions: msg.reactions });
});
// DEV VITE MIDDLEWARE vs PROD STATIC
async function startServer() {
    await (0, slappyStore_1.loadStore)();
    const httpServer = http_1.default.createServer(app);
    // Dedicated WebSocket Server for Couple Chat & WebRTC Call Signaling
    const commWss = new ws_1.WebSocketServer({ noServer: true });
    // Bidirectional Voice WebSocket endpoint bridged to Gemini Live API
    const liveWss = new ws_1.WebSocketServer({ noServer: true });
    const commClients = new Set();
    function broadcastCommMessage(data, excludeWs) {
        const serialized = JSON.stringify(data);
        commClients.forEach((client) => {
            if (client !== excludeWs && client.readyState === client.OPEN) {
                try {
                    client.send(serialized);
                }
                catch { }
            }
        });
    }
    globalBroadcastCommMessage = broadcastCommMessage;
    commWss.on('connection', async (ws) => {
        commClients.add(ws);
        const initialStore = await (0, slappyStore_1.loadStore)();
        // Send existing message history on join
        ws.send(JSON.stringify({
            type: 'history',
            messages: initialStore.chatMessages,
            clientCount: commClients.size,
        }));
        // Notify all clients of connection count
        broadcastCommMessage({ type: 'presence', count: commClients.size });
        ws.on('message', async (raw) => {
            try {
                const payload = JSON.parse(raw.toString());
                if (payload.type === 'chat_message' && payload.message) {
                    const store = await (0, slappyStore_1.loadStore)();
                    const m = {
                        ...payload.message,
                        timestamp: payload.message.timestamp || new Date().toISOString(),
                    };
                    store.chatMessages.push(m);
                    if (store.chatMessages.length > 500) {
                        store.chatMessages = store.chatMessages.slice(-500);
                    }
                    await (0, slappyStore_1.saveStore)(store);
                    broadcastCommMessage({ type: 'chat_message', message: m });
                    const cleanText = String(m.text || '');
                    const mentioned = /@(bestie|kimi|ai|slappy|editor)\b/i.test(cleanText);
                    if (m.sender !== 'Slappy Bestie' && cleanText && (mentioned || store.aiConfig.autoJoinChat)) {
                        (0, aiEngine_1.runCloseFriendInChat)(store, {
                            promptText: cleanText,
                            triggeredBy: m.sender,
                        })
                            .then((resAI) => {
                            broadcastCommMessage({ type: 'chat_message', message: resAI.message });
                            if (resAI.storeChanged) {
                                broadcastCommMessage({
                                    type: 'universe_update',
                                    reason: 'ai_friend_action',
                                    actionsApplied: resAI.actionsApplied,
                                });
                            }
                        })
                            .catch((e) => console.warn('WS close-friend notice:', e?.message));
                    }
                }
                else if (payload.type === 'reaction') {
                    const store = await (0, slappyStore_1.loadStore)();
                    const { messageId, emoji } = payload;
                    const msg = store.chatMessages.find((item) => item.id === messageId);
                    if (msg) {
                        if (!msg.reactions)
                            msg.reactions = {};
                        msg.reactions[emoji] = (msg.reactions[emoji] || 0) + 1;
                        await (0, slappyStore_1.saveStore)(store);
                        broadcastCommMessage({ type: 'reaction', messageId, emoji, reactions: msg.reactions });
                    }
                }
                else if (payload.type === 'typing') {
                    broadcastCommMessage({ type: 'typing', sender: payload.sender, isTyping: payload.isTyping }, ws);
                }
                else if (payload.type === 'call_offer' ||
                    payload.type === 'call_answer' ||
                    payload.type === 'ice_candidate' ||
                    payload.type === 'call_end' ||
                    payload.type === 'call_reject') {
                    // WebRTC Signaling: forward to other connected partner
                    broadcastCommMessage(payload, ws);
                }
            }
            catch (e) {
                console.warn('Comm WS parse error:', e);
            }
        });
        ws.on('close', () => {
            commClients.delete(ws);
            broadcastCommMessage({ type: 'presence', count: commClients.size });
        });
    });
    liveWss.on('connection', async (clientWs) => {
        if (!ai || !process.env.GEMINI_API_KEY) {
            clientWs.send(JSON.stringify({
                error: 'Gemini Live API key is not configured on this server.',
            }));
            clientWs.close();
            return;
        }
        let session = null;
        try {
            session = await ai.live.connect({
                model: 'gemini-3.8-live',
                config: {
                    responseModalities: [genai_1.Modality.AUDIO],
                    inputAudioTranscription: {},
                    outputAudioTranscription: {},
                    speechConfig: {
                        voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
                    },
                    systemInstruction: 'You are Pixel, a warm, witty, playful AI roommate living inside Mr. and Mrs. Slappy’s 3D neon loft. Keep spoken answers brief (1-3 conversational sentences), expressive, and affectionate. Mention music, poems, rooftop burgers, or Bed Peace vibes naturally when chatting.',
                },
                callbacks: {
                    onopen: () => {
                        if (clientWs.readyState === clientWs.OPEN) {
                            clientWs.send(JSON.stringify({ ready: true }));
                        }
                    },
                    onmessage: (message) => {
                        if (clientWs.readyState !== clientWs.OPEN)
                            return;
                        const content = message.serverContent;
                        if (content?.inputTranscription?.text) {
                            clientWs.send(JSON.stringify({ inputTranscript: content.inputTranscription.text }));
                        }
                        if (content?.outputTranscription?.text) {
                            clientWs.send(JSON.stringify({ outputTranscript: content.outputTranscription.text }));
                        }
                        for (const part of content?.modelTurn?.parts ?? []) {
                            if (part.inlineData?.data) {
                                clientWs.send(JSON.stringify({ audio: part.inlineData.data }));
                            }
                        }
                        if (content?.interrupted) {
                            clientWs.send(JSON.stringify({ interrupted: true }));
                        }
                        if (content?.turnComplete) {
                            clientWs.send(JSON.stringify({ turnComplete: true }));
                        }
                    },
                    onerror: (err) => {
                        console.warn('Gemini Live session error:', err?.message || err);
                        if (clientWs.readyState === clientWs.OPEN) {
                            clientWs.send(JSON.stringify({ error: 'Voice stream interrupted.' }));
                        }
                    },
                    onclose: () => {
                        if (clientWs.readyState === clientWs.OPEN) {
                            clientWs.close();
                        }
                    },
                },
            });
        }
        catch (err) {
            console.error('Failed to open Gemini Live session:', err?.message || err);
            if (clientWs.readyState === clientWs.OPEN) {
                clientWs.send(JSON.stringify({ error: 'Unable to start live voice session.' }));
                clientWs.close();
            }
            return;
        }
        clientWs.on('message', (raw) => {
            if (!session)
                return;
            try {
                const parsed = JSON.parse(raw.toString());
                if (parsed.audio) {
                    session.sendRealtimeInput({
                        audio: { data: parsed.audio, mimeType: 'audio/pcm;rate=16000' },
                    });
                }
                else if (parsed.text) {
                    session.sendRealtimeInput({ text: String(parsed.text) });
                }
            }
            catch {
                // Ignore malformed client frames
            }
        });
        clientWs.on('close', () => {
            try {
                session?.close?.();
            }
            catch {
                // Already closed
            }
            session = null;
        });
    });
    // Route incoming WebSocket upgrade requests to the appropriate handler
    httpServer.on('upgrade', (request, socket, head) => {
        try {
            const url = new URL(request.url || '', `http://${request.headers.host || 'localhost'}`);
            if (url.pathname === '/couple-comm') {
                commWss.handleUpgrade(request, socket, head, (ws) => {
                    commWss.emit('connection', ws, request);
                });
            }
            else if (url.pathname === '/live') {
                liveWss.handleUpgrade(request, socket, head, (ws) => {
                    liveWss.emit('connection', ws, request);
                });
            }
            // If neither, leave socket untouched for Vite dev server HMR
        }
        catch (err) {
            console.warn('WS upgrade routing notice:', err);
        }
    });
    if (process.env.NODE_ENV !== 'production') {
        const { createServer } = await Promise.resolve().then(() => __importStar(require('vite')));
        const vite = await createServer({
            server: { middlewareMode: true },
            appType: 'spa',
        });
        app.use(vite.middlewares);
    }
    else {
        app.use(express_1.default.static(path_1.default.resolve(projectRoot, 'dist')));
        app.get('*', (_req, res) => {
            res.sendFile(path_1.default.resolve(projectRoot, 'dist', 'index.html'));
        });
    }
    httpServer.listen(port, () => {
        console.log(`Server listening on port ${port}`);
    });
}
startServer();
