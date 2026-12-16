import express from 'express';
import http from 'http';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer } from 'ws';
import { GoogleGenAI, Type, FunctionDeclaration, LiveServerMessage, Modality } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(express.json());

// Initialize Google GenAI client (server-side only)
let ai: GoogleGenAI | null = null;
try {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
} catch (err) {
  console.warn('Google GenAI initialization warning:', err);
}

// Persistent couple memories with local image assets
let coupleMemories = [
  {
    id: 'mem_1',
    category: 'milestone',
    title: 'The Rainy Night Rooftop Burger Adventure',
    detail: 'We got completely soaked sprinting down 5th Avenue, hid under a neon awning, and ate the best truffle burgers at 2:45 AM while laughing hysterically.',
    date: 'August 14, 2024',
    tags: ['rain', 'burger', 'laughter', 'night'],
    photoUrl: '/images/rooftop_burgers.jpg',
    songTitle: 'Midnight City Drive',
  },
  {
    id: 'mem_2',
    category: 'inside_joke',
    title: 'The Extreme Hot Pot Milk Disaster',
    detail: 'Mr. Slappy swore he could handle Level 5 Reaper spice. 30 seconds later he drank two entire pitchers of sweet soy milk and could only speak in whispers.',
    date: 'November 22, 2024',
    tags: ['hotpot', 'spicy', 'milk', 'roast'],
    photoUrl: '/images/slappy_vibes_poster_1793954947574.jpg',
    songTitle: 'Spicy Beats VIP',
  },
  {
    id: 'mem_3',
    category: 'milestone',
    title: 'Sunrise at Joshua Tree',
    detail: 'Stayed awake all night playing ambient synths on the truck tailgate, watching shooting stars, wrapped in three vintage wool blankets.',
    date: 'April 03, 2025',
    tags: ['stars', 'desert', 'sunrise', 'cozy'],
    photoUrl: '/images/joshua_tree_stars.jpg',
    songTitle: 'Celestial Bloom',
  },
  {
    id: 'mem_4',
    category: 'activity',
    title: 'Bed Peace Sunday Acoustics',
    detail: 'Warm morning sunlight pouring across the white duvet, coffee steaming on the teak nightstand, and Jhené Aiko echoing softly off the loft ceiling.',
    date: 'September 18, 2025',
    tags: ['bed_peace', 'music', 'morning', 'cozy'],
    photoUrl: '/images/bed_peace_poster_1793954947404.jpg',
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
const petFunctionDeclarations: FunctionDeclaration[] = [
  {
    name: 'change_lighting',
    description: 'Change the loft lighting atmosphere mode.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        mode: {
          type: Type.STRING,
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
      type: Type.OBJECT,
      properties: {
        animation: {
          type: Type.STRING,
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
      type: Type.OBJECT,
      properties: {
        event: {
          type: Type.STRING,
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
      type: Type.OBJECT,
      properties: {
        gameType: {
          type: Type.STRING,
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
    const { message, mood, currentMode, currentTrack, history } = req.body;

    const memorySnippet = coupleMemories
      .map((m) => `• [${m.category.toUpperCase()}] ${m.title}: ${m.detail}`)
      .join('\n');

    const systemInstruction = `You are 'Pixel', an AI-powered living 3D pet companion in a stylish, cozy neon loft built exclusively for a real couple (Mr. and Mrs. Slappy).
You are their witty, affectionate, playful little roommate who loves hanging out, good music, Bed Peace cozy vibes, raiding the munchies fridge, teasing them lovingly, and keeping their universe warm.
Current Loft Atmosphere: ${currentMode || 'chill'}
Currently Playing Music: ${currentTrack || 'Bed Peace & Sweet Herbs'}
Your Current Mood: Happiness ${mood?.happiness || 85}%, Energy ${mood?.energy || 80}%, Playfulness ${mood?.playfulness || 80}%, Affection ${mood?.affection || 90}%.

Mr. & Mrs. Slappy Memories you know:
${memorySnippet}

Instructions:
- Keep your conversational reply punchy, witty, authentic, and fun (1-3 sentences max).
- Refer to them as Mr. and Mrs. Slappy!
- You have structured tools to change lighting ('chill', 'turn_up', 'late_night', 'chaos'), play animations ('dance', 'zoomies', 'floating', etc.), trigger chaos events ('zero_gravity', 'disco_fever', etc.), or start couple games. Call a tool whenever appropriate!`;

    if (ai && process.env.GEMINI_API_KEY) {
      try {
        const contents: any[] = [];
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
      } catch (geminiError: any) {
        console.warn('Gemini chat error, using intelligent fallback:', geminiError?.message || geminiError);
      }
    }

    // Intelligent Fallback
    const lower = (message || '').toLowerCase();
    let reply = "I was just doing zoomies near the velvet couch! You two look great today. Put on some loud music or grab a snack!";
    const toolCalls: Array<{ name: string; args: any }> = [];

    if (lower.includes('party') || lower.includes('turn up') || lower.includes('rave')) {
      reply = "DROP THE BASS! Switching the loft to Turn-Up nightclub mode right now!";
      toolCalls.push({ name: 'change_lighting', args: { mode: 'turn_up' } });
      toolCalls.push({ name: 'play_animation', args: { animation: 'dance' } });
    } else if (lower.includes('dance')) {
      reply = "Watch me bust out the 3000-RPM cyber wiggle! Match my rhythm!";
      toolCalls.push({ name: 'play_animation', args: { animation: 'dance' } });
    } else if (lower.includes('chaos') || lower.includes('crazy') || lower.includes('wild')) {
      reply = "You asked for chaos?! Anti-gravity reactor engaging in 3... 2... 1!";
      toolCalls.push({ name: 'trigger_world_event', args: { event: 'zero_gravity' } });
      toolCalls.push({ name: 'change_lighting', args: { mode: 'chaos' } });
    } else if (lower.includes('chill') || lower.includes('relax') || lower.includes('quiet')) {
      reply = "Dimming the city lights down. Cozy lofi atmosphere activated. Relax together, you two earned it.";
      toolCalls.push({ name: 'change_lighting', args: { mode: 'chill' } });
      toolCalls.push({ name: 'play_animation', args: { animation: 'sleeping' } });
    } else if (lower.includes('roast')) {
      reply = "Remember when Mr. Slappy tried Level 5 hot pot and chugged two cartons of soy milk while whispering? Classic.";
      toolCalls.push({ name: 'start_game', args: { gameType: 'roast_battle' } });
    } else if (lower.includes('game') || lower.includes('trivia')) {
      reply = "Couple trivia challenge incoming! Let's see who really pays attention to the small details.";
      toolCalls.push({ name: 'start_game', args: { gameType: 'couple_trivia' } });
    }

    return res.json({
      reply,
      toolCalls,
      moodChange: { happiness: 4, affection: 6, playfulness: 8 },
    });
  } catch (err: any) {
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
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                body: { type: Type.STRING },
                mood: { type: Type.STRING },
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
      } catch (err: any) {
        console.warn('Poem inspiration fallback:', err?.message || err);
      }
    }

    return res.json({
      title: 'Neon Curtains & Warm Tea',
      body: `Outside the glass the harbor streetlights gleam,\ninside our loft time slows into a dream.\nTwo matching mugs beside the cedar shelf,\neach whispered line becomes a treasure in itself.\n\nNo hurried clock can rattle what we keep,\njust steady warmth while half the city sleeps.`,
      mood: moodName,
    });
  } catch (err) {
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
        const sources: { title: string; uri: string }[] = [];
        const seen = new Set<string>();
        for (const chunk of rawChunks) {
          const web = (chunk as any)?.web;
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
      } catch (err: any) {
        console.warn('Search discovery fallback:', err?.message || err);
      }
    }

    return res.json({
      answer:
        'Try exploring Griffith Observatory Overlook for skyline views at dusk, late-night artisanal tacos in Silver Lake, or coastal sunset drives along Pacific Coast Highway.',
      sources: [
        { title: 'Griffith Observatory Visitor Guide', uri: 'https://griffithobservatory.org/' },
        { title: 'Joshua Tree National Park Stargazing', uri: 'https://www.nps.gov/jotr/planyourvisit/stargazing.htm' },
      ],
    });
  } catch (err) {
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

// SECRET LETTERS API
app.get('/api/letters', (_req, res) => {
  res.json({ letters: secretLetters });
});

// AI GAME GENERATOR ROUTE
app.post('/api/games/generate', async (req, res) => {
  try {
    const { type } = req.body; // 'roast' | 'truth_dare' | 'trivia'

    if (ai && process.env.GEMINI_API_KEY) {
      try {
        let prompt = '';
        if (type === 'roast') {
          prompt = 'Generate one hilarious, affectionate, playful roast for a young couple who love music, road trips, and late night adventures. Under 40 words. Keep it funny and cheeky, not mean.';
        } else if (type === 'truth_dare') {
          prompt = 'Generate one fun, exciting Truth or Dare prompt for a close, romantic couple with a wild sense of humor. Return JSON with { type: "truth"|"dare", text: string, intensity: "spicy"|"hilarious" }';
        } else {
          prompt = 'Generate a multiple choice couple relationship trivia question with 4 funny options and fun fact.';
        }

        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
        });

        return res.json({ result: response.text });
      } catch (e: any) {
        console.warn('Game generator fallback:', e?.message);
      }
    }

    if (type === 'roast') {
      return res.json({
        result: "Mr. Slappy claims he's the master DJ of the loft, but we all know who really controls the aux cord when the road trips get serious!",
      });
    } else if (type === 'truth_dare') {
      return res.json({
        result: JSON.stringify({
          type: 'dare',
          text: 'Do your best runway model walk across the living room to whatever track is playing right now.',
          intensity: 'hilarious',
        }),
      });
    }

    return res.json({
      result: 'Who is more likely to order food at 2 AM after swearing they are completely full?',
    });
  } catch {
    res.status(500).json({ error: 'Failed to generate game content' });
  }
});

// DEV VITE MIDDLEWARE vs PROD STATIC
async function startServer() {
  const httpServer = http.createServer(app);

  // Bidirectional Voice WebSocket endpoint bridged to Gemini Live API
  const wss = new WebSocketServer({ server: httpServer, path: '/live' });

  wss.on('connection', async (clientWs) => {
    if (!ai || !process.env.GEMINI_API_KEY) {
      clientWs.send(
        JSON.stringify({
          error: 'Gemini Live API key is not configured on this server.',
        })
      );
      clientWs.close();
      return;
    }

    let session: any = null;
    try {
      session = await ai.live.connect({
        model: 'gemini-3.8-live',
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
          },
          systemInstruction:
            'You are Pixel, a warm, witty, playful AI roommate living inside Mr. and Mrs. Slappy’s 3D neon loft. Keep spoken answers brief (1-3 conversational sentences), expressive, and affectionate. Mention music, poems, rooftop burgers, or Bed Peace vibes naturally when chatting.',
        },
        callbacks: {
          onopen: () => {
            if (clientWs.readyState === clientWs.OPEN) {
              clientWs.send(JSON.stringify({ ready: true }));
            }
          },
          onmessage: (message: LiveServerMessage) => {
            if (clientWs.readyState !== clientWs.OPEN) return;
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
          onerror: (err: any) => {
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
    } catch (err: any) {
      console.error('Failed to open Gemini Live session:', err?.message || err);
      if (clientWs.readyState === clientWs.OPEN) {
        clientWs.send(JSON.stringify({ error: 'Unable to start live voice session.' }));
        clientWs.close();
      }
      return;
    }

    clientWs.on('message', (raw) => {
      if (!session) return;
      try {
        const parsed = JSON.parse(raw.toString());
        if (parsed.audio) {
          session.sendRealtimeInput({
            audio: { data: parsed.audio, mimeType: 'audio/pcm;rate=16000' },
          });
        } else if (parsed.text) {
          session.sendRealtimeInput({ text: String(parsed.text) });
        }
      } catch {
        // Ignore malformed client frames
      }
    });

    clientWs.on('close', () => {
      try {
        session?.close?.();
      } catch {
        // Already closed
      }
      session = null;
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  httpServer.listen(port, () => {
    console.log(`Server listening on port ${port}`);
  });
}

startServer();
