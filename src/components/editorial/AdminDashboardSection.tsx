import React, { useState, useEffect, useCallback } from 'react';
import {
  ShieldCheck,
  Bot,
  Lock,
  Sparkles,
  Image as ImageIcon,
  Newspaper,
  Users,
  Layers,
  Check,
  AlertTriangle,
  Trash2,
  Plus,
  Play,
  ArrowUpRight,
  RefreshCw,
} from 'lucide-react';
import { useUserIdentity } from '../../context/UserIdentityContext';
import { PolaroidMemory } from '../../utils/polaroidMemories';
import { CustomEditorialSectionClient } from './CustomSectionView';
import { resolveEditorialMemoryPhoto } from '../../utils/editorialMedia';

export interface AdminDashboardSectionProps {
  memories: PolaroidMemory[];
  customSections: CustomEditorialSectionClient[];
  onRefreshUniverse: () => Promise<void> | void;
  onNavigateSection: (section: string) => void;
}

type AdminTab = 'llm' | 'context' | 'studio' | 'sections' | 'security';

interface OverviewPayload {
  users: Array<{
    id: string;
    username: string;
    displayName: string;
    role: 'Mr. Slappy' | 'Mrs. Slappy';
    isAdmin: boolean;
    avatarPhoto: string;
    bio: string;
    lastLoginAt?: string;
  }>;
  aiConfig: {
    provider: 'kimi' | 'gemini' | 'auto';
    hasKimiKey: boolean;
    kimiKeyMasked: string;
    kimiBaseUrl: string;
    kimiModel: string;
    hasGeminiKey: boolean;
    geminiKeyMasked: string;
    geminiModel: string;
    friendName: string;
    friendPersona: string;
    autoJoinChat: boolean;
    allowAutoActionsInChat: boolean;
    sharedContextNotes: string[];
  };
  chatLock: {
    enabled: boolean;
    hint: string;
    updatedAt: string;
  };
  stats: {
    chatMessagesCount: number;
    memoriesCount: number;
    totalPhotoComments: number;
    gazetteCount: number;
    quotesCount: number;
    customSectionsCount: number;
  };
}

export const AdminDashboardSection: React.FC<AdminDashboardSectionProps> = ({
  memories,
  customSections,
  onRefreshUniverse,
  onNavigateSection,
}) => {
  const { authUser, isAdmin, authFetch, refreshAuth } = useUserIdentity();
  const [tab, setTab] = useState<AdminTab>('llm');
  const [overview, setOverview] = useState<OverviewPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // LLM Config Form State
  const [provider, setProvider] = useState<'kimi' | 'gemini' | 'auto'>('kimi');
  const [kimiKeyInput, setKimiKeyInput] = useState('');
  const [kimiBaseUrl, setKimiBaseUrl] = useState('https://api.moonshot.ai/v1');
  const [kimiModel, setKimiModel] = useState('kimi-k2-0711-preview');
  const [geminiKeyInput, setGeminiKeyInput] = useState('');
  const [geminiModel, setGeminiModel] = useState('gemini-2.5-flash');
  const [friendName, setFriendName] = useState('Slappy Bestie');
  const [friendPersona, setFriendPersona] = useState('');
  const [autoJoinChat, setAutoJoinChat] = useState(false);
  const [allowAutoActionsInChat, setAllowAutoActionsInChat] = useState(true);
  const [savingAI, setSavingAI] = useState(false);
  const [testingLLM, setTestingLLM] = useState(false);
  const [llmTestResult, setLlmTestResult] = useState<string | null>(null);

  // Context Notes
  const [notes, setNotes] = useState<string[]>([]);
  const [newNote, setNewNote] = useState('');

  // Studio: Photo Context & Comments + Gazette
  const [selectedMemoryId, setSelectedMemoryId] = useState<string>(memories[0]?.id || '');
  const [photoTitleEdit, setPhotoTitleEdit] = useState('');
  const [photoStoryEdit, setPhotoStoryEdit] = useState('');
  const [photoCommentDraft, setPhotoCommentDraft] = useState('');
  const [photoBusy, setPhotoBusy] = useState(false);
  const [gazetteTopic, setGazetteTopic] = useState('');
  const [gazetteBusy, setGazetteBusy] = useState(false);

  // Custom UI Sections Studio
  const [aiSectionPrompt, setAiSectionPrompt] = useState('');
  const [generatingSection, setGeneratingSection] = useState(false);
  const [manualTitle, setManualTitle] = useState('');
  const [manualSubtitle, setManualSubtitle] = useState('');
  const [manualLayout, setManualLayout] = useState<'broadsheet' | 'scrapbook' | 'manifesto' | 'dispatch'>('scrapbook');
  const [manualHeading, setManualHeading] = useState('');
  const [manualBody, setManualBody] = useState('');

  // Security: Chat Lock + Users
  const [lockEnabled, setLockEnabled] = useState(true);
  const [lockNewCode, setLockNewCode] = useState('');
  const [lockHint, setLockHint] = useState('');
  const [savingLock, setSavingLock] = useState(false);
  const [userForm, setUserForm] = useState({
    id: '',
    username: '',
    displayName: '',
    role: 'Mr. Slappy' as 'Mr. Slappy' | 'Mrs. Slappy',
    isAdmin: false,
    bio: '',
    newPassword: '',
  });
  const [confirmClearChat, setConfirmClearChat] = useState(false);

  const flash = (kind: 'ok' | 'err', text: string) => {
    setBanner({ kind, text });
    setTimeout(() => setBanner(null), 5000);
  };

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/admin/overview');
      if (res.ok) {
        const data: OverviewPayload = await res.json();
        setOverview(data);
        setProvider(data.aiConfig.provider);
        setKimiBaseUrl(data.aiConfig.kimiBaseUrl);
        setKimiModel(data.aiConfig.kimiModel);
        setGeminiModel(data.aiConfig.geminiModel);
        setFriendName(data.aiConfig.friendName);
        setFriendPersona(data.aiConfig.friendPersona);
        setAutoJoinChat(data.aiConfig.autoJoinChat);
        setAllowAutoActionsInChat(data.aiConfig.allowAutoActionsInChat);
        setNotes(data.aiConfig.sharedContextNotes || []);
        setLockEnabled(data.chatLock.enabled);
        setLockHint(data.chatLock.hint);
      }
    } catch {
      flash('err', 'Failed to load Admin overview.');
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    if (isAdmin) loadOverview();
    else setLoading(false);
  }, [isAdmin, loadOverview]);

  useEffect(() => {
    const found = memories.find((m) => m.id === selectedMemoryId) || memories[0];
    if (found) {
      if (!selectedMemoryId) setSelectedMemoryId(found.id);
      setPhotoTitleEdit(found.title);
      setPhotoStoryEdit(found.story);
    }
  }, [selectedMemoryId, memories]);

  if (!isAdmin) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="inline-flex p-4 border border-[#141413] bg-[#FBF9F4]">
          <Lock className="w-8 h-8 text-[#A84735]" />
        </div>
        <h2 className="font-serif text-3xl font-bold">Admin Desk Locked</h2>
        <p className="font-mono text-xs text-[#5E5A50]">
          Signed in as @{authUser?.username || 'guest'}. Admin privileges are required to open 09 ADMIN.
        </p>
      </div>
    );
  }

  const handleSaveAIConfig = async (customNotes?: string[]) => {
    setSavingAI(true);
    try {
      const res = await authFetch('/api/admin/ai-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider,
          kimiApiKey: kimiKeyInput.trim() || undefined,
          kimiBaseUrl,
          kimiModel,
          geminiApiKey: geminiKeyInput.trim() || undefined,
          geminiModel,
          friendName,
          friendPersona,
          autoJoinChat,
          allowAutoActionsInChat,
          sharedContextNotes: customNotes ?? notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        flash('err', data.error || 'Could not save AI settings.');
      } else {
        setKimiKeyInput('');
        setGeminiKeyInput('');
        await loadOverview();
        await onRefreshUniverse();
        flash('ok', 'Saved LLM & Close-Friend configuration to disk.');
      }
    } catch {
      flash('err', 'Network error saving AI config.');
    } finally {
      setSavingAI(false);
    }
  };

  const handleTestLLM = async () => {
    setTestingLLM(true);
    setLlmTestResult(null);
    try {
      const res = await authFetch('/api/admin/test-llm', { method: 'POST' });
      const data = await res.json();
      if (res.ok && data.ok) {
        setLlmTestResult(
          `CONNECTED [${data.provider.toUpperCase()} · ${data.model} · ${data.latencyMs}ms]: "${data.reply}"`
        );
      } else {
        setLlmTestResult(`ERROR (${data.latencyMs || 0}ms): ${data.error || 'Test failed'}`);
      }
    } catch {
      setLlmTestResult('ERROR: Could not reach /api/admin/test-llm.');
    } finally {
      setTestingLLM(false);
    }
  };

  const handleAddNote = async () => {
    if (!newNote.trim()) return;
    const updated = [...notes, newNote.trim()];
    setNotes(updated);
    setNewNote('');
    await handleSaveAIConfig(updated);
  };

  const handleDeleteNote = async (idx: number) => {
    const updated = notes.filter((_, i) => i !== idx);
    setNotes(updated);
    await handleSaveAIConfig(updated);
  };

  const handleSavePhotoContext = async () => {
    if (!selectedMemoryId) return;
    setPhotoBusy(true);
    try {
      const res = await authFetch(`/api/server-memories/${selectedMemoryId}/context`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: photoTitleEdit, story: photoStoryEdit }),
      });
      if (res.ok) {
        await onRefreshUniverse();
        flash('ok', 'Photo context updated & persisted to disk.');
      } else {
        flash('err', 'Failed to update photo context.');
      }
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleAddManualPhotoComment = async () => {
    if (!selectedMemoryId || !photoCommentDraft.trim()) return;
    setPhotoBusy(true);
    try {
      const res = await authFetch(`/api/server-memories/${selectedMemoryId}/comment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          author: authUser?.displayName || 'Admin',
          text: photoCommentDraft.trim(),
        }),
      });
      if (res.ok) {
        setPhotoCommentDraft('');
        await onRefreshUniverse();
        await loadOverview();
        flash('ok', 'Comment pinned directly onto photo.');
      }
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleAIEnrichPhoto = async (mode: 'comment' | 'both') => {
    if (!selectedMemoryId) return;
    setPhotoBusy(true);
    try {
      const res = await authFetch(`/api/server-memories/${selectedMemoryId}/ai-enrich`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode }),
      });
      const data = await res.json();
      if (res.ok) {
        await onRefreshUniverse();
        await loadOverview();
        flash('ok', `Bestie added ${mode === 'both' ? 'comment + story context' : 'a comment'} using ${data.provider || 'AI'}.`);
      } else {
        flash('err', data.error || 'AI photo enrichment failed.');
      }
    } finally {
      setPhotoBusy(false);
    }
  };

  const handlePublishGazetteFromChats = async () => {
    setGazetteBusy(true);
    try {
      const res = await authFetch('/api/ai/gazette-dispatch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: gazetteTopic.trim() || undefined,
          userRole: authUser?.displayName || 'Admin',
          publishToGazette: true,
        }),
      });
      const data = await res.json();
      if (res.ok && data.article) {
        setGazetteTopic('');
        await onRefreshUniverse();
        await loadOverview();
        flash('ok', `Published to 03 THE GAZETTE: "${data.article.headline}"`);
      } else {
        flash('err', data.error || 'Could not publish Gazette news.');
      }
    } finally {
      setGazetteBusy(false);
    }
  };

  const handleGenerateAISection = async () => {
    setGeneratingSection(true);
    try {
      const res = await authFetch('/api/custom-sections/generate-from-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt:
            aiSectionPrompt.trim() ||
            'Build an unforgettable magazine spread capturing our Sanctuary chats, favorite photos, and late-night jokes.',
        }),
      });
      const data = await res.json();
      if (res.ok && data.section) {
        setAiSectionPrompt('');
        await onRefreshUniverse();
        await loadOverview();
        flash('ok', `Created UI section "${data.section.num} ${data.section.title}"!`);
      } else {
        flash('err', data.error || 'Could not generate section.');
      }
    } finally {
      setGeneratingSection(false);
    }
  };

  const handleCreateManualSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualTitle.trim() || !manualBody.trim()) return;
    const res = await authFetch('/api/custom-sections', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: manualTitle.trim(),
        subtitle: manualSubtitle.trim() || 'Editorial addition',
        layout: manualLayout,
        createdBy: authUser?.displayName || 'Admin',
        blocks: [{ heading: manualHeading.trim() || manualTitle.trim(), body: manualBody.trim(), tag: 'CUSTOM' }],
      }),
    });
    if (res.ok) {
      setManualTitle('');
      setManualSubtitle('');
      setManualHeading('');
      setManualBody('');
      await onRefreshUniverse();
      await loadOverview();
      flash('ok', 'Created new UI section in navigation.');
    }
  };

  const handleDeleteSection = async (id: string) => {
    const res = await authFetch(`/api/custom-sections/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await onRefreshUniverse();
      await loadOverview();
      flash('ok', 'Section removed.');
    }
  };

  const handleSaveChatLock = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingLock(true);
    try {
      const res = await authFetch('/api/chat-lock/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enabled: lockEnabled,
          newCode: lockNewCode.trim() || undefined,
          hint: lockHint,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setLockNewCode('');
        await loadOverview();
        flash('ok', `Chat Lock ${data.enabled ? 'enabled' : 'disabled'} & saved.`);
      } else {
        flash('err', data.error || 'Failed to update chat lock.');
      }
    } finally {
      setSavingLock(false);
    }
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userForm),
    });
    const data = await res.json();
    if (res.ok) {
      setUserForm({
        id: '',
        username: '',
        displayName: '',
        role: 'Mr. Slappy',
        isAdmin: false,
        bio: '',
        newPassword: '',
      });
      await loadOverview();
      await refreshAuth();
      flash('ok', `Saved account @${data.user.username}`);
    } else {
      flash('err', data.error || 'Could not save user.');
    }
  };

  const handleClearChatHistory = async () => {
    const res = await authFetch('/api/admin/chat-history', { method: 'DELETE' });
    if (res.ok) {
      setConfirmClearChat(false);
      await loadOverview();
      flash('ok', 'Persistent Sanctuary chat history cleared.');
    }
  };

  const activeMem = memories.find((m) => m.id === selectedMemoryId) || memories[0];

  const TABS: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'llm', label: 'KIMI & AI ENGINE', icon: <Bot size={14} /> },
    { id: 'context', label: 'FRIEND CONTEXT', icon: <Sparkles size={14} /> },
    { id: 'studio', label: 'PHOTOS & NEWS', icon: <ImageIcon size={14} /> },
    { id: 'sections', label: 'UI SECTIONS', icon: <Layers size={14} /> },
    { id: 'security', label: 'LOGINS & LOCK', icon: <Lock size={14} /> },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-8">
      {/* Masthead */}
      <header className="border-b-2 border-[#141413] pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#A84735] font-bold flex items-center gap-1.5 mb-1">
            <ShieldCheck size={13} /> 09 ADMIN // PRIVATE CONTROL DESK
          </div>
          <h1 className="font-serif text-[clamp(2.2rem,5vw,3.8rem)] leading-none tracking-[-0.03em]">
            Editorial <span className="italic text-[#A84735]">Command</span> Center
          </h1>
        </div>
        <div className="flex items-center gap-2 font-mono text-[11px]">
          <button
            type="button"
            onClick={() => {
              loadOverview();
              onRefreshUniverse();
            }}
            className="pressable border border-[#141413] bg-[#FBF9F4] hover:bg-[#EAE4D7] px-3 py-1.5 inline-flex items-center gap-1.5"
          >
            <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
            <span>SYNC</span>
          </button>
        </div>
      </header>

      {/* Stats Ticker */}
      {overview && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {[
            ['CHATS SAVED', overview.stats.chatMessagesCount],
            ['PHOTOS', overview.stats.memoriesCount],
            ['PHOTO NOTES', overview.stats.totalPhotoComments],
            ['GAZETTE ISSUES', overview.stats.gazetteCount],
            ['QUOTES', overview.stats.quotesCount],
            ['UI SECTIONS', customSections.length],
          ].map(([label, val]) => (
            <div key={String(label)} className="border border-[#141413] bg-[#FBF9F4] px-3 py-2.5">
              <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#5E5A50]">
                {label}
              </div>
              <div className="font-serif text-2xl font-bold text-[#141413] mt-0.5">{val}</div>
            </div>
          ))}
        </div>
      )}

      {banner && (
        <div
          className={`border px-4 py-3 font-mono text-xs flex items-center justify-between ${
            banner.kind === 'ok'
              ? 'border-[#141413] bg-[#D9F044] text-[#141413]'
              : 'border-[#B52D28] bg-[#B52D28]/10 text-[#B52D28]'
          }`}
        >
          <span>{banner.text}</span>
          <button type="button" onClick={() => setBanner(null)} className="font-bold underline ml-4">
            DISMISS
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#141413]/25 pb-4">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`pressable px-3.5 py-2 border font-mono text-[11px] uppercase tracking-[0.14em] font-bold inline-flex items-center gap-2 ${
              tab === t.id
                ? 'bg-[#141413] text-[#D9F044] border-[#141413]'
                : 'bg-[#FBF9F4] text-[#141413] border-[#141413]/30 hover:border-[#141413]'
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: KIMI & LLM ENGINE */}
      {tab === 'llm' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 border border-[#141413] bg-[#FBF9F4] p-5 sm:p-6 space-y-5 shadow-[4px_4px_0px_#141413]">
            <div className="flex items-center justify-between border-b border-[#141413]/20 pb-3">
              <h2 className="font-serif text-2xl font-bold">Model Routing &amp; Kimi / Moonshot Setup</h2>
              <span className="font-mono text-[10px] px-2 py-0.5 bg-[#D9F044] border border-[#141413] font-bold">
                ACTIVE: {provider.toUpperCase()}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {(['kimi', 'auto', 'gemini'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setProvider(p)}
                  className={`py-2.5 border font-mono text-xs uppercase font-bold ${
                    provider === p
                      ? 'bg-[#141413] text-[#F3EFE6] border-[#141413]'
                      : 'bg-white text-[#5E5A50] border-[#141413]/30'
                  }`}
                >
                  {p === 'kimi' ? 'Kimi First' : p === 'auto' ? 'Auto Fallback' : 'Gemini First'}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5E5A50] mb-1">
                  KIMI API KEY {overview?.aiConfig.hasKimiKey && `(Saved: ${overview.aiConfig.kimiKeyMasked})`}
                </label>
                <input
                  type="password"
                  value={kimiKeyInput}
                  onChange={(e) => setKimiKeyInput(e.target.value)}
                  placeholder={overview?.aiConfig.hasKimiKey ? 'Leave blank to keep saved key' : 'sk-... Moonshot Kimi Key'}
                  className="w-full border border-[#141413]/40 bg-white px-3 py-2 font-mono text-xs"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5E5A50] mb-1">
                  KIMI MODEL
                </label>
                <input
                  type="text"
                  value={kimiModel}
                  onChange={(e) => setKimiModel(e.target.value)}
                  placeholder="kimi-k2-0711-preview"
                  className="w-full border border-[#141413]/40 bg-white px-3 py-2 font-mono text-xs"
                />
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {['kimi-k2-0711-preview', 'kimi-k2-turbo-preview', 'kimi-k2.5', 'moonshot-v1-32k'].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setKimiModel(m)}
                      className="font-mono text-[9px] px-1.5 py-0.5 border border-[#141413]/30 bg-[#EAE4D7] hover:bg-[#D9F044]"
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5E5A50] mb-1">
                  KIMI BASE URL
                </label>
                <input
                  type="text"
                  value={kimiBaseUrl}
                  onChange={(e) => setKimiBaseUrl(e.target.value)}
                  className="w-full border border-[#141413]/40 bg-white px-3 py-2 font-mono text-xs"
                />
                <div className="flex gap-1.5 mt-1.5">
                  <button
                    type="button"
                    onClick={() => setKimiBaseUrl('https://api.moonshot.ai/v1')}
                    className="font-mono text-[9px] px-1.5 py-0.5 border border-[#141413]/30 bg-[#EAE4D7]"
                  >
                    Global (.ai)
                  </button>
                  <button
                    type="button"
                    onClick={() => setKimiBaseUrl('https://api.moonshot.cn/v1')}
                    className="font-mono text-[9px] px-1.5 py-0.5 border border-[#141413]/30 bg-[#EAE4D7]"
                  >
                    China (.cn)
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5E5A50] mb-1">
                  GEMINI FALLBACK KEY {overview?.aiConfig.hasGeminiKey && `(Saved: ${overview.aiConfig.geminiKeyMasked})`}
                </label>
                <input
                  type="password"
                  value={geminiKeyInput}
                  onChange={(e) => setGeminiKeyInput(e.target.value)}
                  placeholder={overview?.aiConfig.hasGeminiKey ? 'Leave blank to keep saved key' : 'AIza... Gemini Key'}
                  className="w-full border border-[#141413]/40 bg-white px-3 py-2 font-mono text-xs"
                />
                <input
                  type="text"
                  value={geminiModel}
                  onChange={(e) => setGeminiModel(e.target.value)}
                  placeholder="gemini-2.5-flash"
                  className="w-full border border-[#141413]/40 bg-white px-3 py-1.5 font-mono text-xs mt-1.5"
                />
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-[#141413]/15">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5E5A50] mb-1">
                    CLOSE FRIEND NAME IN CHAT
                  </label>
                  <input
                    type="text"
                    value={friendName}
                    onChange={(e) => setFriendName(e.target.value)}
                    className="w-full border border-[#141413]/40 bg-white px-3 py-2 font-mono text-xs"
                  />
                </div>
                <div className="flex flex-col justify-center gap-2 pt-2">
                  <label className="inline-flex items-center gap-2 font-mono text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoJoinChat}
                      onChange={(e) => setAutoJoinChat(e.target.checked)}
                    />
                    <span>Auto-chime into every Sanctuary chat message</span>
                  </label>
                  <label className="inline-flex items-center gap-2 font-mono text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={allowAutoActionsInChat}
                      onChange={(e) => setAllowAutoActionsInChat(e.target.checked)}
                    />
                    <span>Allow commenting on photos &amp; building news/UI from chat</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5E5A50] mb-1">
                  CLOSE FRIEND PERSONALITY &amp; VOICE PROMPT
                </label>
                <textarea
                  rows={4}
                  value={friendPersona}
                  onChange={(e) => setFriendPersona(e.target.value)}
                  className="w-full border border-[#141413]/40 bg-white p-3 font-sans text-sm"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={savingAI}
                onClick={() => handleSaveAIConfig()}
                className="pressable bg-[#141413] text-[#D9F044] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.14em]"
              >
                {savingAI ? 'SAVING...' : 'SAVE AI CONFIGURATION'}
              </button>
              <button
                type="button"
                disabled={testingLLM}
                onClick={handleTestLLM}
                className="pressable border border-[#141413] bg-white hover:bg-[#EAE4D7] px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.14em] inline-flex items-center gap-1.5"
              >
                <Play size={13} />
                <span>{testingLLM ? 'TESTING...' : 'TEST LIVE CONNECTION'}</span>
              </button>
            </div>

            {llmTestResult && (
              <div className="border border-[#141413] bg-[#EAE4D7] p-3 font-mono text-xs text-[#141413]">
                {llmTestResult}
              </div>
            )}
          </div>

          <aside className="lg:col-span-4 border border-[#141413] bg-[#EAE4D7] p-5 space-y-4">
            <h3 className="font-serif text-xl font-bold">How Deep Friend Context Works</h3>
            <p className="text-sm text-[#33312B] leading-relaxed">
              Every time you tag <strong>@bestie</strong>, tap <strong>BESTIE</strong> in Sanctuary Chat, or generate Gazette news and new UI pages, the backend feeds:
            </p>
            <ul className="space-y-2 font-mono text-[11px] text-[#141413]">
              <li>• Last 35 persistent chat messages</li>
              <li>• All {memories.length} archive photos, captions &amp; comments</li>
              <li>• Overheard couple quotes &amp; Gazette issues</li>
              <li>• All custom lore notes you pin in Friend Context</li>
            </ul>
          </aside>
        </section>
      )}

      {/* TAB 2: CONTEXT & LORE BRAIN */}
      {tab === 'context' && (
        <section className="border border-[#141413] bg-[#FBF9F4] p-5 sm:p-7 space-y-5 shadow-[4px_4px_0px_#141413]">
          <div>
            <h2 className="font-serif text-2xl font-bold">Inner-Circle Memory &amp; Shared Lore Notes</h2>
            <p className="font-mono text-xs text-[#5E5A50] mt-1">
              Add private traditions, nicknames, trip plans, cravings, or milestones so Kimi/Bestie brings them up organically.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddNote()}
              placeholder="e.g., Remember our rainy Sunday blanket fort bet in November..."
              className="flex-1 border border-[#141413]/40 bg-white px-3.5 py-2.5 font-sans text-sm"
            />
            <button
              type="button"
              onClick={handleAddNote}
              className="pressable bg-[#141413] text-[#D9F044] px-4 py-2.5 font-mono text-xs font-bold uppercase inline-flex items-center justify-center gap-1.5"
            >
              <Plus size={14} /> ADD CONTEXT NOTE
            </button>
          </div>

          <div className="space-y-2">
            {notes.map((n, i) => (
              <div
                key={i}
                className="flex items-start justify-between gap-3 border border-[#141413]/25 bg-white p-3"
              >
                <div className="text-sm text-[#141413] leading-relaxed">
                  <span className="font-mono text-[10px] text-[#A84735] font-bold mr-2">
                    #{String(i + 1).padStart(2, '0')}
                  </span>
                  {n}
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteNote(i)}
                  className="text-[#5E5A50] hover:text-[#B52D28] p-1 shrink-0"
                  title="Remove note"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 3: PHOTOS & NEWS STUDIO */}
      {tab === 'studio' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Photo Context & AI Commenting */}
          <div className="lg:col-span-7 border border-[#141413] bg-[#FBF9F4] p-5 space-y-4 shadow-[4px_4px_0px_#141413]">
            <h2 className="font-serif text-2xl font-bold">Photo Context &amp; Close-Friend Comments</h2>

            <select
              value={activeMem?.id || ''}
              onChange={(e) => setSelectedMemoryId(e.target.value)}
              className="w-full border border-[#141413] bg-white px-3 py-2 font-mono text-xs"
            >
              {memories.map((m) => (
                <option key={m.id} value={m.id}>
                  [{m.id}] {m.title} ({m.comments?.length || 0} notes)
                </option>
              ))}
            </select>

            {activeMem && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-4 items-start">
                  <img
                    src={resolveEditorialMemoryPhoto(activeMem)}
                    alt={activeMem.title}
                    className="w-full sm:w-36 h-40 object-cover border border-[#141413]"
                  />
                  <div className="flex-1 w-full space-y-2.5">
                    <input
                      type="text"
                      value={photoTitleEdit}
                      onChange={(e) => setPhotoTitleEdit(e.target.value)}
                      className="w-full border border-[#141413]/40 bg-white px-3 py-2 font-serif text-lg font-bold"
                    />
                    <textarea
                      rows={3}
                      value={photoStoryEdit}
                      onChange={(e) => setPhotoStoryEdit(e.target.value)}
                      className="w-full border border-[#141413]/40 bg-white p-2.5 text-sm"
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={photoBusy}
                        onClick={handleSavePhotoContext}
                        className="pressable bg-[#141413] text-[#F3EFE6] px-3.5 py-2 font-mono text-[11px] font-bold uppercase"
                      >
                        SAVE CONTEXT
                      </button>
                      <button
                        type="button"
                        disabled={photoBusy}
                        onClick={() => handleAIEnrichPhoto('both')}
                        className="pressable bg-[#D9F044] text-[#141413] border border-[#141413] px-3.5 py-2 font-mono text-[11px] font-bold uppercase inline-flex items-center gap-1.5"
                      >
                        <Sparkles size={13} /> {photoBusy ? 'WRITING...' : 'AI ADD COMMENT & CONTEXT'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Direct comment input */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={photoCommentDraft}
                    onChange={(e) => setPhotoCommentDraft(e.target.value)}
                    placeholder="Leave a comment directly on this memory..."
                    className="flex-1 border border-[#141413]/40 bg-white px-3 py-2 text-sm"
                  />
                  <button
                    type="button"
                    disabled={photoBusy || !photoCommentDraft.trim()}
                    onClick={handleAddManualPhotoComment}
                    className="pressable border border-[#141413] bg-[#EAE4D7] px-3.5 py-2 font-mono text-[11px] font-bold uppercase"
                  >
                    COMMENT
                  </button>
                </div>

                {/* Existing Comments List */}
                <div className="space-y-1.5 pt-2 border-t border-[#141413]/15">
                  <div className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#5E5A50]">
                    EXISTING COMMENTS ({activeMem.comments?.length || 0})
                  </div>
                  {(activeMem.comments || []).length === 0 ? (
                    <p className="font-mono text-xs text-[#827C70]">No comments yet on this frame.</p>
                  ) : (
                    (activeMem.comments || []).map((c) => (
                      <div key={c.id} className="border border-[#141413]/20 bg-white px-3 py-2 text-xs">
                        <span className="font-mono font-bold text-[#A84735]">{c.author}: </span>
                        <span>{c.text}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right: Gazette News From Chats */}
          <div className="lg:col-span-5 border border-[#141413] bg-[#FBF9F4] p-5 space-y-4 shadow-[4px_4px_0px_#141413]">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-bold">Chat → Gazette Press</h2>
              <Newspaper size={18} className="text-[#A84735]" />
            </div>
            <p className="text-sm text-[#33312B] leading-relaxed">
              Have Kimi / Slappy Bestie spin your recent Sanctuary conversations and inside jokes into a published broadsheet article on 03 The Gazette.
            </p>
            <textarea
              rows={3}
              value={gazetteTopic}
              onChange={(e) => setGazetteTopic(e.target.value)}
              placeholder="Optional headline angle (leave blank to auto-pull directly from recent chats)..."
              className="w-full border border-[#141413]/40 bg-white p-3 text-sm"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={gazetteBusy}
                onClick={handlePublishGazetteFromChats}
                className="pressable bg-[#141413] text-[#D9F044] px-4 py-2.5 font-mono text-xs font-bold uppercase inline-flex items-center gap-1.5"
              >
                <Newspaper size={14} />
                <span>{gazetteBusy ? 'PRINTING...' : 'PUBLISH NEWS FROM CHATS'}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateSection('gazette')}
                className="pressable border border-[#141413] bg-white px-3.5 py-2.5 font-mono text-xs font-bold uppercase inline-flex items-center gap-1"
              >
                <span>OPEN GAZETTE</span> <ArrowUpRight size={13} />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* TAB 4: DYNAMIC UI SECTIONS STUDIO */}
      {tab === 'sections' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 border border-[#141413] bg-[#FBF9F4] p-5 space-y-4 shadow-[4px_4px_0px_#141413]">
            <h2 className="font-serif text-2xl font-bold">AI Section Architect (From Your Chats)</h2>
            <p className="text-sm text-[#33312B]">
              Tell Bestie what kind of new magazine section to build out of your conversations &amp; photos (e.g. &ldquo;Our 2 AM Food Rankings&rdquo;, &ldquo;Date Ideas From This Week&rdquo;, or &ldquo;Nairobi Rainy Day Almanac&rdquo;). It appears immediately in navigation.
            </p>
            <textarea
              rows={3}
              value={aiSectionPrompt}
              onChange={(e) => setAiSectionPrompt(e.target.value)}
              placeholder="Describe the new UI section you want AI to invent & populate from your real chats..."
              className="w-full border border-[#141413]/40 bg-white p-3 text-sm"
            />
            <button
              type="button"
              disabled={generatingSection}
              onClick={handleGenerateAISection}
              className="pressable bg-[#141413] text-[#D9F044] px-4 py-2.5 font-mono text-xs font-bold uppercase inline-flex items-center gap-2"
            >
              <Sparkles size={14} />
              <span>{generatingSection ? 'GENERATING UI SECTION...' : 'CREATE UI SECTION WITH AI'}</span>
            </button>

            <div className="pt-4 border-t border-[#141413]/20 space-y-2.5">
              <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#5E5A50] font-bold">
                LIVE CUSTOM SECTIONS ({customSections.length})
              </div>
              {customSections.length === 0 ? (
                <p className="font-mono text-xs text-[#827C70]">No custom sections created yet.</p>
              ) : (
                customSections.map((sec) => (
                  <div
                    key={sec.id}
                    className="border border-[#141413] bg-white p-3 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-serif text-lg font-bold truncate">
                        {sec.num} {sec.title}
                      </div>
                      <div className="font-mono text-[10px] text-[#5E5A50] truncate">
                        {sec.layout.toUpperCase()} · {sec.blocks.length} blocks · {sec.createdBy}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onNavigateSection(sec.id)}
                        className="pressable border border-[#141413] bg-[#D9F044] px-2.5 py-1 font-mono text-[10px] font-bold uppercase"
                      >
                        VIEW
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSection(sec.id)}
                        className="p-1.5 border border-[#B52D28]/40 text-[#B52D28] hover:bg-[#B52D28] hover:text-white"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <form
            onSubmit={handleCreateManualSection}
            className="lg:col-span-6 border border-[#141413] bg-[#FBF9F4] p-5 space-y-3 shadow-[4px_4px_0px_#141413]"
          >
            <h2 className="font-serif text-2xl font-bold">Manual Custom Section Builder</h2>
            <input
              type="text"
              value={manualTitle}
              onChange={(e) => setManualTitle(e.target.value)}
              placeholder="Section Title (e.g. Sunday Bucket List)"
              className="w-full border border-[#141413]/40 bg-white px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={manualSubtitle}
                onChange={(e) => setManualSubtitle(e.target.value)}
                placeholder="Subtitle"
                className="border border-[#141413]/40 bg-white px-3 py-2 text-sm"
              />
              <select
                value={manualLayout}
                onChange={(e) => setManualLayout(e.target.value as any)}
                className="border border-[#141413]/40 bg-white px-3 py-2 font-mono text-xs"
              >
                <option value="scrapbook">Layout: Scrapbook Cards</option>
                <option value="broadsheet">Layout: Newspaper Columns</option>
                <option value="manifesto">Layout: Split Manifesto</option>
                <option value="dispatch">Layout: Editorial Dispatch</option>
              </select>
            </div>
            <input
              type="text"
              value={manualHeading}
              onChange={(e) => setManualHeading(e.target.value)}
              placeholder="First Block Heading"
              className="w-full border border-[#141413]/40 bg-white px-3 py-2 text-sm"
            />
            <textarea
              rows={4}
              value={manualBody}
              onChange={(e) => setManualBody(e.target.value)}
              placeholder="Content copy..."
              className="w-full border border-[#141413]/40 bg-white p-3 text-sm"
            />
            <button
              type="submit"
              className="pressable bg-[#141413] text-[#F3EFE6] px-4 py-2.5 font-mono text-xs font-bold uppercase"
            >
              ADD SECTION TO MAGAZINE
            </button>
          </form>
        </section>
      )}

      {/* TAB 5: LOGINS & CHAT LOCK CODE */}
      {tab === 'security' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Chat Lock Config */}
          <div className="lg:col-span-5 space-y-6">
            <form
              onSubmit={handleSaveChatLock}
              className="border border-[#141413] bg-[#FBF9F4] p-5 space-y-4 shadow-[4px_4px_0px_#141413]"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-bold">Sanctuary Chat Lock Code</h2>
                <Lock size={18} className="text-[#A84735]" />
              </div>

              <label className="flex items-center gap-2.5 font-mono text-xs font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={lockEnabled}
                  onChange={(e) => setLockEnabled(e.target.checked)}
                />
                <span>REQUIRE PASSCODE WHEN OPENING CHAT</span>
              </label>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5E5A50] mb-1">
                  NEW LOCK CODE (MIN 3 DIGITS / CHARS)
                </label>
                <input
                  type="password"
                  value={lockNewCode}
                  onChange={(e) => setLockNewCode(e.target.value)}
                  placeholder="Leave blank to keep existing PIN"
                  className="w-full border border-[#141413]/40 bg-white px-3 py-2 font-mono text-sm"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5E5A50] mb-1">
                  LOCK SCREEN HINT
                </label>
                <input
                  type="text"
                  value={lockHint}
                  onChange={(e) => setLockHint(e.target.value)}
                  className="w-full border border-[#141413]/40 bg-white px-3 py-2 font-mono text-xs"
                />
              </div>

              <button
                type="submit"
                disabled={savingLock}
                className="pressable bg-[#141413] text-[#D9F044] px-4 py-2.5 font-mono text-xs font-bold uppercase w-full"
              >
                {savingLock ? 'UPDATING...' : 'SAVE CHAT LOCK'}
              </button>
            </form>

            {/* Clear Chat Danger Zone */}
            <div className="border border-[#B52D28] bg-[#B52D28]/5 p-5 space-y-3">
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-[#B52D28]">
                <AlertTriangle size={15} /> CHAT ARCHIVE MAINTENANCE
              </div>
              {!confirmClearChat ? (
                <button
                  type="button"
                  onClick={() => setConfirmClearChat(true)}
                  className="pressable border border-[#B52D28] text-[#B52D28] px-3.5 py-2 font-mono text-xs font-bold uppercase"
                >
                  CLEAR PERSISTENT CHAT LOG
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleClearChatHistory}
                    className="pressable bg-[#B52D28] text-white px-3.5 py-2 font-mono text-xs font-bold uppercase"
                  >
                    CONFIRM ERASE ALL CHATS
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearChat(false)}
                    className="px-3 py-2 font-mono text-xs border border-[#141413]/30"
                  >
                    CANCEL
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* User Specific Logins */}
          <div className="lg:col-span-7 border border-[#141413] bg-[#FBF9F4] p-5 space-y-5 shadow-[4px_4px_0px_#141413]">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-bold">User-Specific Logins &amp; Passwords</h2>
              <Users size={18} />
            </div>

            <div className="space-y-2">
              {overview?.users.map((u) => (
                <div
                  key={u.id}
                  className="border border-[#141413]/30 bg-white p-3 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={u.avatarPhoto}
                      alt={u.displayName}
                      className="w-10 h-10 object-cover border border-[#141413]/30"
                    />
                    <div className="min-w-0">
                      <div className="font-serif font-bold text-base truncate flex items-center gap-2">
                        <span>{u.displayName}</span>
                        {u.isAdmin && (
                          <span className="font-mono text-[9px] px-1.5 py-0.5 bg-[#D9F044] border border-[#141413]">
                            ADMIN
                          </span>
                        )}
                      </div>
                      <div className="font-mono text-[10px] text-[#5E5A50]">
                        @{u.username} · Role: {u.role}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setUserForm({
                        id: u.id,
                        username: u.username,
                        displayName: u.displayName,
                        role: u.role,
                        isAdmin: u.isAdmin,
                        bio: u.bio,
                        newPassword: '',
                      })
                    }
                    className="pressable border border-[#141413] bg-[#EAE4D7] px-2.5 py-1 font-mono text-[10px] font-bold uppercase"
                  >
                    EDIT / RESET PASS
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={handleSaveUser} className="border-t border-[#141413]/20 pt-4 space-y-3">
              <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#A84735] font-bold">
                {userForm.id ? `EDITING @${userForm.username}` : 'CREATE NEW LOGIN OR UPDATE EXISTING'}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  value={userForm.username}
                  onChange={(e) => setUserForm({ ...userForm, username: e.target.value })}
                  placeholder="username (e.g. mr.slappy)"
                  className="border border-[#141413]/40 bg-white px-3 py-2 font-mono text-xs"
                />
                <input
                  type="text"
                  required
                  value={userForm.displayName}
                  onChange={(e) => setUserForm({ ...userForm, displayName: e.target.value })}
                  placeholder="Display Name"
                  className="border border-[#141413]/40 bg-white px-3 py-2 text-sm"
                />
                <select
                  value={userForm.role}
                  onChange={(e) => setUserForm({ ...userForm, role: e.target.value as any })}
                  className="border border-[#141413]/40 bg-white px-3 py-2 font-mono text-xs"
                >
                  <option value="Mr. Slappy">Couple Persona: Mr. Slappy</option>
                  <option value="Mrs. Slappy">Couple Persona: Mrs. Slappy</option>
                </select>
                <input
                  type="password"
                  value={userForm.newPassword}
                  onChange={(e) => setUserForm({ ...userForm, newPassword: e.target.value })}
                  placeholder={userForm.id ? 'New password (optional)' : 'Password (min 3 chars)'}
                  className="border border-[#141413]/40 bg-white px-3 py-2 font-mono text-xs"
                />
              </div>
              <input
                type="text"
                value={userForm.bio}
                onChange={(e) => setUserForm({ ...userForm, bio: e.target.value })}
                placeholder="Short couple bio..."
                className="w-full border border-[#141413]/40 bg-white px-3 py-2 text-sm"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="inline-flex items-center gap-2 font-mono text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={userForm.isAdmin}
                    onChange={(e) => setUserForm({ ...userForm, isAdmin: e.target.checked })}
                  />
                  <span>Grant Admin Dashboard privileges</span>
                </label>
                <div className="flex gap-2">
                  {userForm.id && (
                    <button
                      type="button"
                      onClick={() =>
                        setUserForm({
                          id: '',
                          username: '',
                          displayName: '',
                          role: 'Mr. Slappy',
                          isAdmin: false,
                          bio: '',
                          newPassword: '',
                        })
                      }
                      className="px-3 py-2 font-mono text-xs border border-[#141413]/30"
                    >
                      CANCEL
                    </button>
                  )}
                  <button
                    type="submit"
                    className="pressable bg-[#141413] text-[#D9F044] px-4 py-2 font-mono text-xs font-bold uppercase inline-flex items-center gap-1"
                  >
                    <Check size={13} /> SAVE ACCOUNT
                  </button>
                </div>
              </div>
            </form>
          </div>
        </section>
      )}
    </div>
  );
};
