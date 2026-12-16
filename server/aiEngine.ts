import { GoogleGenAI } from '@google/genai';
import {
  SlappyStoreData,
  StoredChatMessage,
  AIActionApplied,
  CustomEditorialSection,
  addPhotoCommentToStore,
  appendPhotoContextToStore,
  saveStore,
} from './slappyStore';
import { GazetteArticle, CoupleQuote } from '../src/utils/gazetteAndQuotes';

export interface LLMCallOptions {
  store: SlappyStoreData;
  systemPrompt: string;
  userPrompt: string;
  messages?: Array<{ role: 'user' | 'assistant'; content: string }>;
  jsonMode?: boolean;
  temperature?: number;
}

export interface LLMCallResult {
  text: string;
  provider: 'kimi' | 'gemini';
  model: string;
}

function getEffectiveKimiKey(store: SlappyStoreData): string {
  return (
    store.aiConfig.kimiApiKey ||
    process.env.MOONSHOT_API_KEY ||
    process.env.KIMI_API_KEY ||
    ''
  ).trim();
}

function getEffectiveGeminiKey(store: SlappyStoreData): string {
  return (store.aiConfig.geminiApiKey || process.env.GEMINI_API_KEY || '').trim();
}

export function buildDeepRelationshipContext(store: SlappyStoreData): string {
  const usersSummary = store.users
    .map((u) => `- ${u.displayName} (@${u.username}, role: ${u.role}): ${u.bio}`)
    .join('\n');

  const adminNotes =
    store.aiConfig.sharedContextNotes.length > 0
      ? store.aiConfig.sharedContextNotes.map((n, i) => `${i + 1}. ${n}`).join('\n')
      : 'None recorded yet.';

  const photosSummary = store.memories
    .slice(0, 30)
    .map((m) => {
      const commentsStr =
        m.comments && m.comments.length > 0
          ? m.comments.map((c) => `    * ${c.author || 'Partner'}: "${c.text}"`).join('\n')
          : '    * (no comments yet)';
      return `  - [${m.id}] "${m.title}" (${m.date}, tag: ${m.category}, track: ${m.associatedTrack || 'none'}, author: ${m.author})\n    Story: ${m.story}\n    Comments:\n${commentsStr}`;
    })
    .join('\n');

  const quotesSummary = store.coupleQuotes
    .slice(0, 12)
    .map((q) => `  - ${q.quote} — ${q.speaker} (${q.context || q.category})`)
    .join('\n');

  const gazetteSummary = store.gazetteArticles
    .slice(0, 8)
    .map((g) => `  - [${g.volume} | ${g.category}] "${g.headline}" — ${g.subhead}`)
    .join('\n');

  const recentChats = store.chatMessages
    .slice(-35)
    .map((c) => {
      const mediaTag = c.imageUrl ? ' [attached photo]' : c.audioUrl ? ' [voice note]' : '';
      return `  [${new Date(c.timestamp).toLocaleString()}] ${c.sender}: ${c.text || ''}${mediaTag}`;
    })
    .join('\n');

  const customSectionsSummary =
    store.customSections.length > 0
      ? store.customSections
          .map((s) => `  - [${s.id}] Chapter ${s.num}: "${s.title}" (${s.blocks.length} blocks)`)
          .join('\n')
      : '  (No custom dynamic UI sections created yet.)';

  return `=== COUPLE PROFILES ===
${usersSummary}

=== INNER CIRCLE CONTEXT & LORE NOTES ===
${adminNotes}

=== PHOTO ARCHIVE (${store.memories.length} MEMORIES) ===
${photosSummary}

=== OVERHEARD QUOTES ===
${quotesSummary}

=== RECENT SLAPPY GAZETTE NEWS ===
${gazetteSummary}

=== DYNAMIC EDITORIAL UI SECTIONS ===
${customSectionsSummary}

=== PERSISTENT SANCTUARY CHAT HISTORY (MOST RECENT 35) ===
${recentChats || '  (No messages yet)'}`;
}

async function callKimi(opts: LLMCallOptions, apiKey: string): Promise<LLMCallResult> {
  const baseUrl = (opts.store.aiConfig.kimiBaseUrl || 'https://api.moonshot.ai/v1').replace(/\/+$/, '');
  const model = opts.store.aiConfig.kimiModel || 'kimi-k2-0711-preview';

  const chatMessages = [
    { role: 'system', content: opts.systemPrompt },
    ...(opts.messages || []),
    { role: 'user', content: opts.userPrompt },
  ];

  const makeRequest = async (useJsonFormat: boolean) => {
    const body: Record<string, unknown> = {
      model,
      messages: chatMessages,
      temperature: opts.temperature ?? (model.includes('kimi-k2.5') ? 1 : 0.75),
    };
    if (useJsonFormat) {
      body.response_format = { type: 'json_object' };
    }

    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
    });

    const rawText = await res.text();
    if (!res.ok) {
      throw new Error(`Kimi API ${res.status}: ${rawText.slice(0, 300)}`);
    }
    const parsed = JSON.parse(rawText);
    const content = parsed?.choices?.[0]?.message?.content;
    if (!content || typeof content !== 'string') {
      throw new Error('Kimi API returned empty message content.');
    }
    return {
      text: content,
      provider: 'kimi' as const,
      model: parsed?.model || model,
    };
  };

  if (opts.jsonMode) {
    try {
      return await makeRequest(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('response_format') || msg.includes('400')) {
        return await makeRequest(false);
      }
      throw err;
    }
  }

  return await makeRequest(false);
}

async function callGemini(opts: LLMCallOptions, apiKey: string): Promise<LLMCallResult> {
  const model = opts.store.aiConfig.geminiModel || 'gemini-2.5-flash';
  const ai = new GoogleGenAI({ apiKey });

  const historyBlock =
    opts.messages && opts.messages.length > 0
      ? `\n\nConversation so far:\n${opts.messages
          .map((m) => `${m.role === 'assistant' ? 'Bestie' : 'Partner'}: ${m.content}`)
          .join('\n')}`
      : '';

  const response = await ai.models.generateContent({
    model,
    contents: `${opts.userPrompt}${historyBlock}`,
    config: {
      systemInstruction: opts.systemPrompt,
      ...(opts.jsonMode ? { responseMimeType: 'application/json' } : {}),
    },
  });

  const text = response.text?.trim() || '';
  if (!text) throw new Error('Gemini API returned empty content.');
  return {
    text,
    provider: 'gemini',
    model,
  };
}

export async function callSlappyLLM(opts: LLMCallOptions): Promise<LLMCallResult> {
  const kimiKey = getEffectiveKimiKey(opts.store);
  const geminiKey = getEffectiveGeminiKey(opts.store);
  const preferred = opts.store.aiConfig.provider || 'auto';

  const errors: string[] = [];

  if (preferred === 'kimi') {
    if (!kimiKey) {
      if (geminiKey) return callGemini(opts, geminiKey);
      throw new Error('No Kimi / Moonshot API key or Gemini key is configured.');
    }
    try {
      return await callKimi(opts, kimiKey);
    } catch (err) {
      errors.push(err instanceof Error ? err.message : String(err));
      if (geminiKey) return callGemini(opts, geminiKey);
      throw new Error(errors.join(' | '));
    }
  }

  if (preferred === 'gemini') {
    if (!geminiKey) {
      if (kimiKey) return await callKimi(opts, kimiKey);
      throw new Error('No Gemini API key configured.');
    }
    try {
      return await callGemini(opts, geminiKey);
    } catch (err) {
      errors.push(err instanceof Error ? err.message : String(err));
      if (kimiKey) return await callKimi(opts, kimiKey);
      throw new Error(errors.join(' | '));
    }
  }

  // 'auto': try Kimi first if configured, else Gemini
  if (kimiKey) {
    try {
      return await callKimi(opts, kimiKey);
    } catch (err) {
      errors.push(err instanceof Error ? err.message : String(err));
    }
  }
  if (geminiKey) {
    try {
      return await callGemini(opts, geminiKey);
    } catch (err) {
      errors.push(err instanceof Error ? err.message : String(err));
    }
  }

  throw new Error(errors.join(' | ') || 'No LLM API key configured (add Kimi or Gemini key in Admin).');
}

export function extractJsonObject<T = Record<string, any>>(raw: string): T | null {
  try {
    return JSON.parse(raw) as T;
  } catch {
    const start = raw.indexOf('{');
    const end = raw.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(raw.slice(start, end + 1)) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
}

interface RawOrchestratorAction {
  type:
    | 'add_photo_comment'
    | 'enrich_photo_context'
    | 'publish_gazette_news'
    | 'create_custom_section'
    | 'add_quote';
  memoryId?: string;
  text?: string;
  extraContext?: string;
  updatedTitle?: string;
  headline?: string;
  subhead?: string;
  category?: GazetteArticle['category'];
  leadParagraph?: string;
  quoteSnippet?: string;
  author?: string;
  speaker?: CoupleQuote['speaker'];
  context?: string;
  quoteCategory?: CoupleQuote['category'];
  title?: string;
  subtitle?: string;
  layout?: CustomEditorialSection['layout'];
  blocks?: Array<{
    heading: string;
    tag?: string;
    body: string;
    quote?: string;
    photoId?: string;
  }>;
}

export function applyCreativeActions(
  store: SlappyStoreData,
  actions: RawOrchestratorAction[],
  createdByLabel: string
): AIActionApplied[] {
  const applied: AIActionApplied[] = [];

  for (const act of actions || []) {
    if (!act || typeof act !== 'object') continue;

    if (act.type === 'add_photo_comment' && act.memoryId && act.text) {
      const res = addPhotoCommentToStore(store, act.memoryId, createdByLabel, act.text);
      if (res) {
        applied.push({
          type: 'photo_comment',
          label: `Commented on "${res.memory.title}"`,
          targetId: res.memory.id,
        });
      }
    } else if (act.type === 'enrich_photo_context' && act.memoryId && act.extraContext) {
      const mem = appendPhotoContextToStore(store, act.memoryId, act.extraContext, act.updatedTitle);
      if (mem) {
        applied.push({
          type: 'photo_context',
          label: `Added story context to "${mem.title}"`,
          targetId: mem.id,
        });
      }
    } else if (act.type === 'publish_gazette_news' && act.headline && act.leadParagraph) {
      const validCategories: GazetteArticle['category'][] = [
        'INVESTIGATION',
        'BREAKING DISASTER',
        'TREATY',
        'EDITORIAL',
        'SPORTS & LEISURE',
      ];
      const article: GazetteArticle = {
        id: `gaz_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        volume: `VOL. XII · NO. ${store.gazetteArticles.length + 43}`,
        issueDate: new Date()
          .toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
          .toUpperCase(),
        category: validCategories.includes(act.category as GazetteArticle['category'])
          ? (act.category as GazetteArticle['category'])
          : 'EDITORIAL',
        headline: act.headline.trim(),
        subhead:
          act.subhead?.trim() || 'Fresh off the Sanctuary Line press — filed from tonight’s chat.',
        author: act.author?.trim() || `By ${createdByLabel}`,
        leadParagraph: act.leadParagraph.trim(),
        quoteSnippet: act.quoteSnippet?.trim(),
        readTime: '2 min read',
      };
      store.gazetteArticles.unshift(article);
      applied.push({
        type: 'gazette_article',
        label: `Published Gazette: "${article.headline}"`,
        targetId: article.id,
      });
    } else if (act.type === 'add_quote' && act.text) {
      const validTags: CoupleQuote['category'][] = [
        'late_night',
        'argument',
        'food',
        'romance',
        'chaos',
      ];
      const cleanQ = act.text.trim();
      const q: CoupleQuote = {
        id: `q_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        quote: cleanQ.startsWith('“') ? cleanQ : `“${cleanQ}”`,
        speaker:
          act.speaker === 'Mrs. Slappy' ||
          act.speaker === 'Mr. Slappy' ||
          act.speaker === 'Both' ||
          act.speaker === 'Overheard at 2 AM'
            ? act.speaker
            : 'Both',
        context: act.context?.trim() || 'Captured from Sanctuary Line chat',
        date: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
        upvotes: 1,
        category: validTags.includes(act.quoteCategory as CoupleQuote['category'])
          ? (act.quoteCategory as CoupleQuote['category'])
          : 'chaos',
      };
      store.coupleQuotes.unshift(q);
      applied.push({
        type: 'quote',
        label: `Archived quote by ${q.speaker}`,
        targetId: q.id,
      });
    } else if (
      act.type === 'create_custom_section' &&
      act.title &&
      Array.isArray(act.blocks) &&
      act.blocks.length > 0
    ) {
      const secNum = String(10 + store.customSections.length).padStart(2, '0');
      const safeId = `custom_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
      const validLayouts: CustomEditorialSection['layout'][] = [
        'broadsheet',
        'scrapbook',
        'manifesto',
        'dispatch',
      ];
      const newSec: CustomEditorialSection = {
        id: safeId,
        num: secNum,
        title: act.title.trim(),
        subtitle:
          act.subtitle?.trim() || 'A living editorial supplement woven straight from your conversations.',
        layout: validLayouts.includes(act.layout as CustomEditorialSection['layout'])
          ? (act.layout as CustomEditorialSection['layout'])
          : 'broadsheet',
        accentColor: '#A84735',
        blocks: act.blocks.slice(0, 8).map((b, i) => ({
          id: `blk_${Date.now()}_${i}`,
          heading: (b.heading || `Note ${i + 1}`).trim(),
          tag: b.tag?.trim() || 'LIVE ARCHIVE',
          body: (b.body || '').trim(),
          quote: b.quote?.trim(),
          photoId: b.photoId?.trim(),
          createdAt: new Date().toISOString(),
        })),
        createdBy: createdByLabel,
        createdAt: new Date().toISOString(),
        sourceNote: 'Generated by Slappy Bestie from live Sanctuary chat & memories',
      };
      store.customSections.push(newSec);
      applied.push({
        type: 'custom_section',
        label: `Created section "${newSec.num} ${newSec.title}"`,
        sectionId: newSec.id,
      });
    }
  }

  return applied;
}

export async function runCloseFriendInChat(
  store: SlappyStoreData,
  opts: {
    promptText: string;
    triggeredBy: string;
    allowActions?: boolean;
  }
): Promise<{
  message: StoredChatMessage;
  actionsApplied: AIActionApplied[];
  storeChanged: boolean;
}> {
  const friendName = store.aiConfig.friendName || 'Slappy Bestie';
  const contextDossier = buildDeepRelationshipContext(store);
  const canAct = opts.allowActions ?? store.aiConfig.allowAutoActionsInChat;

  const systemPrompt = `${store.aiConfig.friendPersona}

ROLE & CREATIVE POWER:
You are actively inside Mr. Slappy & Mrs. Slappy's private persistent Sanctuary chat right now as "${friendName}" — their trusted, witty, emotionally plugged-in close friend who remembers everything about them.
You have FULL read-and-write creative authority over their living magazine:
${
  canAct
    ? `- Whenever it genuinely fits the moment (or when they ask you to add a comment to a photo, save context/lore to an image, write Gazette news from your chat, save a funny quote, or invent/build a whole new magazine UI section), return those actions in the "actions" JSON array!
- Only create a custom_section or publish_gazette_news or photo comment if the prompt naturally calls for it or you spotted an iconic chat moment worth immortalizing (don't spam empty actions on casual "hey" messages).`
    : '- Respond conversationally as their close friend (actions are currently paused unless explicitly triggered from Admin).'
}

RESPONSE FORMAT:
Respond strictly as valid JSON matching this schema:
{
  "reply": "Your natural, warm close-friend reply in chat (2-5 punchy conversational sentences — specific, funny, caring, referencing their real shared details when relevant).",
  "actions": [
    // Optional array of actions to mutate the live magazine right now:
    // 1) Comment on a photo from PHOTO ARCHIVE using its exact memoryId (e.g., "pol_1"):
    // { "type": "add_photo_comment", "memoryId": "pol_1", "text": "..." }
    // 2) Add rich story context or update a photo title:
    // { "type": "enrich_photo_context", "memoryId": "pol_4", "extraContext": "...", "updatedTitle": "..." }
    // 3) Publish a fresh Slappy Gazette news dispatch based on this chat:
    // { "type": "publish_gazette_news", "headline": "...", "subhead": "...", "category": "INVESTIGATION" | "BREAKING DISASTER" | "TREATY" | "EDITORIAL" | "SPORTS & LEISURE", "leadParagraph": "2-3 rich broadsheet paragraphs...", "quoteSnippet": "..." }
    // 4) Archive a memorable quote:
    // { "type": "add_quote", "text": "...", "speaker": "Mr. Slappy" | "Mrs. Slappy" | "Both" | "Overheard at 2 AM", "context": "...", "quoteCategory": "late_night" | "argument" | "food" | "romance" | "chaos" }
    // 5) Build a brand-new editorial UI section that immediately appears in navigation:
    // { "type": "create_custom_section", "title": "...", "subtitle": "...", "layout": "broadsheet" | "scrapbook" | "manifesto" | "dispatch", "blocks": [{ "heading": "...", "tag": "...", "body": "...", "quote": "...", "photoId": "pol_1" }] }
  ]
}

FULL SHARED UNIVERSE CONTEXT:
${contextDossier}`;

  const userPrompt = `${opts.triggeredBy} just said in the Sanctuary chat:
"${opts.promptText}"

Reply in character as ${friendName} and include any helpful/creative "actions" if the moment calls for it.`;

  let replyText = '';
  let actionsApplied: AIActionApplied[] = [];
  let usedProvider = 'archive-fallback';
  let usedModel = 'offline-bestie';

  try {
    const llmRes = await callSlappyLLM({
      store,
      systemPrompt,
      userPrompt,
      jsonMode: true,
    });
    usedProvider = llmRes.provider;
    usedModel = llmRes.model;

    const parsed = extractJsonObject<{ reply?: string; actions?: RawOrchestratorAction[] }>(llmRes.text);
    if (parsed && typeof parsed.reply === 'string' && parsed.reply.trim()) {
      replyText = parsed.reply.trim();
      if (canAct && Array.isArray(parsed.actions) && parsed.actions.length > 0) {
        actionsApplied = applyCreativeActions(store, parsed.actions, friendName);
      }
    } else {
      replyText = llmRes.text.trim();
    }
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : '';
    const latestQuote = store.coupleQuotes[0]?.text || 'Bed Peace & Sweet Herbs';
    replyText = errMsg.includes('No ')
      ? `Hey ${opts.triggeredBy} — I'm right here in your Sanctuary, though I don't have a live Kimi or Gemini API key saved in Admin yet! Drop your Moonshot/Kimi key under 09 ADMIN -> LLM Engine and I'll jump straight back in with full memory of "${latestQuote}".`
      : `Oof, my signal blinked for a second (${errMsg.slice(0, 90)}), but I caught what you said, ${opts.triggeredBy}! Check the Kimi/Gemini key or base URL in 09 ADMIN if this keeps happening.`;
  }

  const aiMessage: StoredChatMessage = {
    id: `ai_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    sender: 'Slappy Bestie',
    text: replyText,
    timestamp: new Date().toISOString(),
    reactions: {},
    meta: {
      isAI: true,
      provider: usedProvider,
      model: usedModel,
      actionsApplied: actionsApplied.length > 0 ? actionsApplied : undefined,
    },
  };

  store.chatMessages.push(aiMessage);
  if (store.chatMessages.length > 500) {
    store.chatMessages = store.chatMessages.slice(-500);
  }
  await saveStore(store);

  return {
    message: aiMessage,
    actionsApplied,
    storeChanged: actionsApplied.length > 0,
  };
}
