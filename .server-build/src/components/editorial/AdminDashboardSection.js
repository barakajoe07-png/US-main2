"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminDashboardSection = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const lucide_react_1 = require("lucide-react");
const UserIdentityContext_1 = require("../../context/UserIdentityContext");
const editorialMedia_1 = require("../../utils/editorialMedia");
const AdminDashboardSection = ({ memories, customSections, onRefreshUniverse, onNavigateSection, }) => {
    const { authUser, isAdmin, authFetch, refreshAuth } = (0, UserIdentityContext_1.useUserIdentity)();
    const [tab, setTab] = (0, react_1.useState)('llm');
    const [overview, setOverview] = (0, react_1.useState)(null);
    const [loading, setLoading] = (0, react_1.useState)(true);
    const [banner, setBanner] = (0, react_1.useState)(null);
    // LLM Config Form State
    const [provider, setProvider] = (0, react_1.useState)('kimi');
    const [kimiKeyInput, setKimiKeyInput] = (0, react_1.useState)('');
    const [kimiBaseUrl, setKimiBaseUrl] = (0, react_1.useState)('https://api.moonshot.ai/v1');
    const [kimiModel, setKimiModel] = (0, react_1.useState)('kimi-k2-0711-preview');
    const [geminiKeyInput, setGeminiKeyInput] = (0, react_1.useState)('');
    const [geminiModel, setGeminiModel] = (0, react_1.useState)('gemini-2.5-flash');
    const [friendName, setFriendName] = (0, react_1.useState)('Slappy Bestie');
    const [friendPersona, setFriendPersona] = (0, react_1.useState)('');
    const [autoJoinChat, setAutoJoinChat] = (0, react_1.useState)(false);
    const [allowAutoActionsInChat, setAllowAutoActionsInChat] = (0, react_1.useState)(true);
    const [savingAI, setSavingAI] = (0, react_1.useState)(false);
    const [testingLLM, setTestingLLM] = (0, react_1.useState)(false);
    const [llmTestResult, setLlmTestResult] = (0, react_1.useState)(null);
    // Context Notes
    const [notes, setNotes] = (0, react_1.useState)([]);
    const [newNote, setNewNote] = (0, react_1.useState)('');
    // Studio: Photo Context & Comments + Gazette
    const [selectedMemoryId, setSelectedMemoryId] = (0, react_1.useState)(memories[0]?.id || '');
    const [photoTitleEdit, setPhotoTitleEdit] = (0, react_1.useState)('');
    const [photoStoryEdit, setPhotoStoryEdit] = (0, react_1.useState)('');
    const [photoCommentDraft, setPhotoCommentDraft] = (0, react_1.useState)('');
    const [photoBusy, setPhotoBusy] = (0, react_1.useState)(false);
    const [gazetteTopic, setGazetteTopic] = (0, react_1.useState)('');
    const [gazetteBusy, setGazetteBusy] = (0, react_1.useState)(false);
    // Custom UI Sections Studio
    const [aiSectionPrompt, setAiSectionPrompt] = (0, react_1.useState)('');
    const [generatingSection, setGeneratingSection] = (0, react_1.useState)(false);
    const [manualTitle, setManualTitle] = (0, react_1.useState)('');
    const [manualSubtitle, setManualSubtitle] = (0, react_1.useState)('');
    const [manualLayout, setManualLayout] = (0, react_1.useState)('scrapbook');
    const [manualHeading, setManualHeading] = (0, react_1.useState)('');
    const [manualBody, setManualBody] = (0, react_1.useState)('');
    // Security: Chat Lock + Users
    const [lockEnabled, setLockEnabled] = (0, react_1.useState)(true);
    const [lockNewCode, setLockNewCode] = (0, react_1.useState)('');
    const [lockHint, setLockHint] = (0, react_1.useState)('');
    const [savingLock, setSavingLock] = (0, react_1.useState)(false);
    const [userForm, setUserForm] = (0, react_1.useState)({
        id: '',
        username: '',
        displayName: '',
        role: 'Mr. Slappy',
        isAdmin: false,
        bio: '',
        newPassword: '',
    });
    const [confirmClearChat, setConfirmClearChat] = (0, react_1.useState)(false);
    const flash = (kind, text) => {
        setBanner({ kind, text });
        setTimeout(() => setBanner(null), 5000);
    };
    const loadOverview = (0, react_1.useCallback)(async () => {
        setLoading(true);
        try {
            const res = await authFetch('/api/admin/overview');
            if (res.ok) {
                const data = await res.json();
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
        }
        catch {
            flash('err', 'Failed to load Admin overview.');
        }
        finally {
            setLoading(false);
        }
    }, [authFetch]);
    (0, react_1.useEffect)(() => {
        if (isAdmin)
            loadOverview();
        else
            setLoading(false);
    }, [isAdmin, loadOverview]);
    (0, react_1.useEffect)(() => {
        const found = memories.find((m) => m.id === selectedMemoryId) || memories[0];
        if (found) {
            if (!selectedMemoryId)
                setSelectedMemoryId(found.id);
            setPhotoTitleEdit(found.title);
            setPhotoStoryEdit(found.story);
        }
    }, [selectedMemoryId, memories]);
    if (!isAdmin) {
        return ((0, jsx_runtime_1.jsxs)("div", { className: "max-w-3xl mx-auto px-4 py-16 text-center space-y-4", children: [(0, jsx_runtime_1.jsx)("div", { className: "inline-flex p-4 border border-[#141413] bg-[#FBF9F4]", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Lock, { className: "w-8 h-8 text-[#A84735]" }) }), (0, jsx_runtime_1.jsx)("h2", { className: "font-serif text-3xl font-bold", children: "Admin Desk Locked" }), (0, jsx_runtime_1.jsxs)("p", { className: "font-mono text-xs text-[#5E5A50]", children: ["Signed in as @", authUser?.username || 'guest', ". Admin privileges are required to open 09 ADMIN."] })] }));
    }
    const handleSaveAIConfig = async (customNotes) => {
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
            }
            else {
                setKimiKeyInput('');
                setGeminiKeyInput('');
                await loadOverview();
                await onRefreshUniverse();
                flash('ok', 'Saved LLM & Close-Friend configuration to disk.');
            }
        }
        catch {
            flash('err', 'Network error saving AI config.');
        }
        finally {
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
                setLlmTestResult(`CONNECTED [${data.provider.toUpperCase()} · ${data.model} · ${data.latencyMs}ms]: "${data.reply}"`);
            }
            else {
                setLlmTestResult(`ERROR (${data.latencyMs || 0}ms): ${data.error || 'Test failed'}`);
            }
        }
        catch {
            setLlmTestResult('ERROR: Could not reach /api/admin/test-llm.');
        }
        finally {
            setTestingLLM(false);
        }
    };
    const handleAddNote = async () => {
        if (!newNote.trim())
            return;
        const updated = [...notes, newNote.trim()];
        setNotes(updated);
        setNewNote('');
        await handleSaveAIConfig(updated);
    };
    const handleDeleteNote = async (idx) => {
        const updated = notes.filter((_, i) => i !== idx);
        setNotes(updated);
        await handleSaveAIConfig(updated);
    };
    const handleSavePhotoContext = async () => {
        if (!selectedMemoryId)
            return;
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
            }
            else {
                flash('err', 'Failed to update photo context.');
            }
        }
        finally {
            setPhotoBusy(false);
        }
    };
    const handleAddManualPhotoComment = async () => {
        if (!selectedMemoryId || !photoCommentDraft.trim())
            return;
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
        }
        finally {
            setPhotoBusy(false);
        }
    };
    const handleAIEnrichPhoto = async (mode) => {
        if (!selectedMemoryId)
            return;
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
            }
            else {
                flash('err', data.error || 'AI photo enrichment failed.');
            }
        }
        finally {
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
            }
            else {
                flash('err', data.error || 'Could not publish Gazette news.');
            }
        }
        finally {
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
                    prompt: aiSectionPrompt.trim() ||
                        'Build an unforgettable magazine spread capturing our Sanctuary chats, favorite photos, and late-night jokes.',
                }),
            });
            const data = await res.json();
            if (res.ok && data.section) {
                setAiSectionPrompt('');
                await onRefreshUniverse();
                await loadOverview();
                flash('ok', `Created UI section "${data.section.num} ${data.section.title}"!`);
            }
            else {
                flash('err', data.error || 'Could not generate section.');
            }
        }
        finally {
            setGeneratingSection(false);
        }
    };
    const handleCreateManualSection = async (e) => {
        e.preventDefault();
        if (!manualTitle.trim() || !manualBody.trim())
            return;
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
    const handleDeleteSection = async (id) => {
        const res = await authFetch(`/api/custom-sections/${id}`, { method: 'DELETE' });
        if (res.ok) {
            await onRefreshUniverse();
            await loadOverview();
            flash('ok', 'Section removed.');
        }
    };
    const handleSaveChatLock = async (e) => {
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
            }
            else {
                flash('err', data.error || 'Failed to update chat lock.');
            }
        }
        finally {
            setSavingLock(false);
        }
    };
    const handleSaveUser = async (e) => {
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
        }
        else {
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
    const TABS = [
        { id: 'llm', label: 'KIMI & AI ENGINE', icon: (0, jsx_runtime_1.jsx)(lucide_react_1.Bot, { size: 14 }) },
        { id: 'context', label: 'FRIEND CONTEXT', icon: (0, jsx_runtime_1.jsx)(lucide_react_1.Sparkles, { size: 14 }) },
        { id: 'studio', label: 'PHOTOS & NEWS', icon: (0, jsx_runtime_1.jsx)(lucide_react_1.Image, { size: 14 }) },
        { id: 'sections', label: 'UI SECTIONS', icon: (0, jsx_runtime_1.jsx)(lucide_react_1.Layers, { size: 14 }) },
        { id: 'security', label: 'LOGINS & LOCK', icon: (0, jsx_runtime_1.jsx)(lucide_react_1.Lock, { size: 14 }) },
    ];
    return ((0, jsx_runtime_1.jsxs)("div", { className: "max-w-6xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-8", children: [(0, jsx_runtime_1.jsxs)("header", { className: "border-b-2 border-[#141413] pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsxs)("div", { className: "font-mono text-[10px] uppercase tracking-[0.2em] text-[#A84735] font-bold flex items-center gap-1.5 mb-1", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.ShieldCheck, { size: 13 }), " 09 ADMIN // PRIVATE CONTROL DESK"] }), (0, jsx_runtime_1.jsxs)("h1", { className: "font-serif text-[clamp(2.2rem,5vw,3.8rem)] leading-none tracking-[-0.03em]", children: ["Editorial ", (0, jsx_runtime_1.jsx)("span", { className: "italic text-[#A84735]", children: "Command" }), " Center"] })] }), (0, jsx_runtime_1.jsx)("div", { className: "flex items-center gap-2 font-mono text-[11px]", children: (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => {
                                loadOverview();
                                onRefreshUniverse();
                            }, className: "pressable border border-[#141413] bg-[#FBF9F4] hover:bg-[#EAE4D7] px-3 py-1.5 inline-flex items-center gap-1.5", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.RefreshCw, { size: 12, className: loading ? 'animate-spin' : '' }), (0, jsx_runtime_1.jsx)("span", { children: "SYNC" })] }) })] }), overview && ((0, jsx_runtime_1.jsx)("div", { className: "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5", children: [
                    ['CHATS SAVED', overview.stats.chatMessagesCount],
                    ['PHOTOS', overview.stats.memoriesCount],
                    ['PHOTO NOTES', overview.stats.totalPhotoComments],
                    ['GAZETTE ISSUES', overview.stats.gazetteCount],
                    ['QUOTES', overview.stats.quotesCount],
                    ['UI SECTIONS', customSections.length],
                ].map(([label, val]) => ((0, jsx_runtime_1.jsxs)("div", { className: "border border-[#141413] bg-[#FBF9F4] px-3 py-2.5", children: [(0, jsx_runtime_1.jsx)("div", { className: "font-mono text-[9px] uppercase tracking-[0.16em] text-[#5E5A50]", children: label }), (0, jsx_runtime_1.jsx)("div", { className: "font-serif text-2xl font-bold text-[#141413] mt-0.5", children: val })] }, String(label)))) })), banner && ((0, jsx_runtime_1.jsxs)("div", { className: `border px-4 py-3 font-mono text-xs flex items-center justify-between ${banner.kind === 'ok'
                    ? 'border-[#141413] bg-[#D9F044] text-[#141413]'
                    : 'border-[#B52D28] bg-[#B52D28]/10 text-[#B52D28]'}`, children: [(0, jsx_runtime_1.jsx)("span", { children: banner.text }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setBanner(null), className: "font-bold underline ml-4", children: "DISMISS" })] })), (0, jsx_runtime_1.jsx)("div", { className: "flex flex-wrap gap-2 border-b border-[#141413]/25 pb-4", children: TABS.map((t) => ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setTab(t.id), className: `pressable px-3.5 py-2 border font-mono text-[11px] uppercase tracking-[0.14em] font-bold inline-flex items-center gap-2 ${tab === t.id
                        ? 'bg-[#141413] text-[#D9F044] border-[#141413]'
                        : 'bg-[#FBF9F4] text-[#141413] border-[#141413]/30 hover:border-[#141413]'}`, children: [t.icon, (0, jsx_runtime_1.jsx)("span", { children: t.label })] }, t.id))) }), tab === 'llm' && ((0, jsx_runtime_1.jsxs)("section", { className: "grid grid-cols-1 lg:grid-cols-12 gap-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "lg:col-span-8 border border-[#141413] bg-[#FBF9F4] p-5 sm:p-6 space-y-5 shadow-[4px_4px_0px_#141413]", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between border-b border-[#141413]/20 pb-3", children: [(0, jsx_runtime_1.jsx)("h2", { className: "font-serif text-2xl font-bold", children: "Model Routing & Kimi / Moonshot Setup" }), (0, jsx_runtime_1.jsxs)("span", { className: "font-mono text-[10px] px-2 py-0.5 bg-[#D9F044] border border-[#141413] font-bold", children: ["ACTIVE: ", provider.toUpperCase()] })] }), (0, jsx_runtime_1.jsx)("div", { className: "grid grid-cols-3 gap-2", children: ['kimi', 'auto', 'gemini'].map((p) => ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setProvider(p), className: `py-2.5 border font-mono text-xs uppercase font-bold ${provider === p
                                        ? 'bg-[#141413] text-[#F3EFE6] border-[#141413]'
                                        : 'bg-white text-[#5E5A50] border-[#141413]/30'}`, children: p === 'kimi' ? 'Kimi First' : p === 'auto' ? 'Auto Fallback' : 'Gemini First' }, p))) }), (0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsxs)("label", { className: "block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5E5A50] mb-1", children: ["KIMI API KEY ", overview?.aiConfig.hasKimiKey && `(Saved: ${overview.aiConfig.kimiKeyMasked})`] }), (0, jsx_runtime_1.jsx)("input", { type: "password", value: kimiKeyInput, onChange: (e) => setKimiKeyInput(e.target.value), placeholder: overview?.aiConfig.hasKimiKey ? 'Leave blank to keep saved key' : 'sk-... Moonshot Kimi Key', className: "w-full border border-[#141413]/40 bg-white px-3 py-2 font-mono text-xs" })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5E5A50] mb-1", children: "KIMI MODEL" }), (0, jsx_runtime_1.jsx)("input", { type: "text", value: kimiModel, onChange: (e) => setKimiModel(e.target.value), placeholder: "kimi-k2-0711-preview", className: "w-full border border-[#141413]/40 bg-white px-3 py-2 font-mono text-xs" }), (0, jsx_runtime_1.jsx)("div", { className: "flex flex-wrap gap-1.5 mt-1.5", children: ['kimi-k2-0711-preview', 'kimi-k2-turbo-preview', 'kimi-k2.5', 'moonshot-v1-32k'].map((m) => ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setKimiModel(m), className: "font-mono text-[9px] px-1.5 py-0.5 border border-[#141413]/30 bg-[#EAE4D7] hover:bg-[#D9F044]", children: m }, m))) })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5E5A50] mb-1", children: "KIMI BASE URL" }), (0, jsx_runtime_1.jsx)("input", { type: "text", value: kimiBaseUrl, onChange: (e) => setKimiBaseUrl(e.target.value), className: "w-full border border-[#141413]/40 bg-white px-3 py-2 font-mono text-xs" }), (0, jsx_runtime_1.jsxs)("div", { className: "flex gap-1.5 mt-1.5", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setKimiBaseUrl('https://api.moonshot.ai/v1'), className: "font-mono text-[9px] px-1.5 py-0.5 border border-[#141413]/30 bg-[#EAE4D7]", children: "Global (.ai)" }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setKimiBaseUrl('https://api.moonshot.cn/v1'), className: "font-mono text-[9px] px-1.5 py-0.5 border border-[#141413]/30 bg-[#EAE4D7]", children: "China (.cn)" })] })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsxs)("label", { className: "block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5E5A50] mb-1", children: ["GEMINI FALLBACK KEY ", overview?.aiConfig.hasGeminiKey && `(Saved: ${overview.aiConfig.geminiKeyMasked})`] }), (0, jsx_runtime_1.jsx)("input", { type: "password", value: geminiKeyInput, onChange: (e) => setGeminiKeyInput(e.target.value), placeholder: overview?.aiConfig.hasGeminiKey ? 'Leave blank to keep saved key' : 'AIza... Gemini Key', className: "w-full border border-[#141413]/40 bg-white px-3 py-2 font-mono text-xs" }), (0, jsx_runtime_1.jsx)("input", { type: "text", value: geminiModel, onChange: (e) => setGeminiModel(e.target.value), placeholder: "gemini-2.5-flash", className: "w-full border border-[#141413]/40 bg-white px-3 py-1.5 font-mono text-xs mt-1.5" })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-3 pt-2 border-t border-[#141413]/15", children: [(0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5E5A50] mb-1", children: "CLOSE FRIEND NAME IN CHAT" }), (0, jsx_runtime_1.jsx)("input", { type: "text", value: friendName, onChange: (e) => setFriendName(e.target.value), className: "w-full border border-[#141413]/40 bg-white px-3 py-2 font-mono text-xs" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-col justify-center gap-2 pt-2", children: [(0, jsx_runtime_1.jsxs)("label", { className: "inline-flex items-center gap-2 font-mono text-xs cursor-pointer", children: [(0, jsx_runtime_1.jsx)("input", { type: "checkbox", checked: autoJoinChat, onChange: (e) => setAutoJoinChat(e.target.checked) }), (0, jsx_runtime_1.jsx)("span", { children: "Auto-chime into every Sanctuary chat message" })] }), (0, jsx_runtime_1.jsxs)("label", { className: "inline-flex items-center gap-2 font-mono text-xs cursor-pointer", children: [(0, jsx_runtime_1.jsx)("input", { type: "checkbox", checked: allowAutoActionsInChat, onChange: (e) => setAllowAutoActionsInChat(e.target.checked) }), (0, jsx_runtime_1.jsx)("span", { children: "Allow commenting on photos & building news/UI from chat" })] })] })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5E5A50] mb-1", children: "CLOSE FRIEND PERSONALITY & VOICE PROMPT" }), (0, jsx_runtime_1.jsx)("textarea", { rows: 4, value: friendPersona, onChange: (e) => setFriendPersona(e.target.value), className: "w-full border border-[#141413]/40 bg-white p-3 font-sans text-sm" })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap gap-3", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", disabled: savingAI, onClick: () => handleSaveAIConfig(), className: "pressable bg-[#141413] text-[#D9F044] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.14em]", children: savingAI ? 'SAVING...' : 'SAVE AI CONFIGURATION' }), (0, jsx_runtime_1.jsxs)("button", { type: "button", disabled: testingLLM, onClick: handleTestLLM, className: "pressable border border-[#141413] bg-white hover:bg-[#EAE4D7] px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.14em] inline-flex items-center gap-1.5", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Play, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: testingLLM ? 'TESTING...' : 'TEST LIVE CONNECTION' })] })] }), llmTestResult && ((0, jsx_runtime_1.jsx)("div", { className: "border border-[#141413] bg-[#EAE4D7] p-3 font-mono text-xs text-[#141413]", children: llmTestResult }))] }), (0, jsx_runtime_1.jsxs)("aside", { className: "lg:col-span-4 border border-[#141413] bg-[#EAE4D7] p-5 space-y-4", children: [(0, jsx_runtime_1.jsx)("h3", { className: "font-serif text-xl font-bold", children: "How Deep Friend Context Works" }), (0, jsx_runtime_1.jsxs)("p", { className: "text-sm text-[#33312B] leading-relaxed", children: ["Every time you tag ", (0, jsx_runtime_1.jsx)("strong", { children: "@bestie" }), ", tap ", (0, jsx_runtime_1.jsx)("strong", { children: "BESTIE" }), " in Sanctuary Chat, or generate Gazette news and new UI pages, the backend feeds:"] }), (0, jsx_runtime_1.jsxs)("ul", { className: "space-y-2 font-mono text-[11px] text-[#141413]", children: [(0, jsx_runtime_1.jsx)("li", { children: "\u2022 Last 35 persistent chat messages" }), (0, jsx_runtime_1.jsxs)("li", { children: ["\u2022 All ", memories.length, " archive photos, captions & comments"] }), (0, jsx_runtime_1.jsx)("li", { children: "\u2022 Overheard couple quotes & Gazette issues" }), (0, jsx_runtime_1.jsx)("li", { children: "\u2022 All custom lore notes you pin in Friend Context" })] })] })] })), tab === 'context' && ((0, jsx_runtime_1.jsxs)("section", { className: "border border-[#141413] bg-[#FBF9F4] p-5 sm:p-7 space-y-5 shadow-[4px_4px_0px_#141413]", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("h2", { className: "font-serif text-2xl font-bold", children: "Inner-Circle Memory & Shared Lore Notes" }), (0, jsx_runtime_1.jsx)("p", { className: "font-mono text-xs text-[#5E5A50] mt-1", children: "Add private traditions, nicknames, trip plans, cravings, or milestones so Kimi/Bestie brings them up organically." })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-col sm:flex-row gap-2", children: [(0, jsx_runtime_1.jsx)("input", { type: "text", value: newNote, onChange: (e) => setNewNote(e.target.value), onKeyDown: (e) => e.key === 'Enter' && handleAddNote(), placeholder: "e.g., Remember our rainy Sunday blanket fort bet in November...", className: "flex-1 border border-[#141413]/40 bg-white px-3.5 py-2.5 font-sans text-sm" }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: handleAddNote, className: "pressable bg-[#141413] text-[#D9F044] px-4 py-2.5 font-mono text-xs font-bold uppercase inline-flex items-center justify-center gap-1.5", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Plus, { size: 14 }), " ADD CONTEXT NOTE"] })] }), (0, jsx_runtime_1.jsx)("div", { className: "space-y-2", children: notes.map((n, i) => ((0, jsx_runtime_1.jsxs)("div", { className: "flex items-start justify-between gap-3 border border-[#141413]/25 bg-white p-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "text-sm text-[#141413] leading-relaxed", children: [(0, jsx_runtime_1.jsxs)("span", { className: "font-mono text-[10px] text-[#A84735] font-bold mr-2", children: ["#", String(i + 1).padStart(2, '0')] }), n] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => handleDeleteNote(i), className: "text-[#5E5A50] hover:text-[#B52D28] p-1 shrink-0", title: "Remove note", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Trash2, { size: 14 }) })] }, i))) })] })), tab === 'studio' && ((0, jsx_runtime_1.jsxs)("section", { className: "grid grid-cols-1 lg:grid-cols-12 gap-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "lg:col-span-7 border border-[#141413] bg-[#FBF9F4] p-5 space-y-4 shadow-[4px_4px_0px_#141413]", children: [(0, jsx_runtime_1.jsx)("h2", { className: "font-serif text-2xl font-bold", children: "Photo Context & Close-Friend Comments" }), (0, jsx_runtime_1.jsx)("select", { value: activeMem?.id || '', onChange: (e) => setSelectedMemoryId(e.target.value), className: "w-full border border-[#141413] bg-white px-3 py-2 font-mono text-xs", children: memories.map((m) => ((0, jsx_runtime_1.jsxs)("option", { value: m.id, children: ["[", m.id, "] ", m.title, " (", m.comments?.length || 0, " notes)"] }, m.id))) }), activeMem && ((0, jsx_runtime_1.jsxs)("div", { className: "space-y-4", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-col sm:flex-row gap-4 items-start", children: [(0, jsx_runtime_1.jsx)("img", { src: (0, editorialMedia_1.resolveEditorialMemoryPhoto)(activeMem), alt: activeMem.title, className: "w-full sm:w-36 h-40 object-cover border border-[#141413]" }), (0, jsx_runtime_1.jsxs)("div", { className: "flex-1 w-full space-y-2.5", children: [(0, jsx_runtime_1.jsx)("input", { type: "text", value: photoTitleEdit, onChange: (e) => setPhotoTitleEdit(e.target.value), className: "w-full border border-[#141413]/40 bg-white px-3 py-2 font-serif text-lg font-bold" }), (0, jsx_runtime_1.jsx)("textarea", { rows: 3, value: photoStoryEdit, onChange: (e) => setPhotoStoryEdit(e.target.value), className: "w-full border border-[#141413]/40 bg-white p-2.5 text-sm" }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap gap-2", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", disabled: photoBusy, onClick: handleSavePhotoContext, className: "pressable bg-[#141413] text-[#F3EFE6] px-3.5 py-2 font-mono text-[11px] font-bold uppercase", children: "SAVE CONTEXT" }), (0, jsx_runtime_1.jsxs)("button", { type: "button", disabled: photoBusy, onClick: () => handleAIEnrichPhoto('both'), className: "pressable bg-[#D9F044] text-[#141413] border border-[#141413] px-3.5 py-2 font-mono text-[11px] font-bold uppercase inline-flex items-center gap-1.5", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Sparkles, { size: 13 }), " ", photoBusy ? 'WRITING...' : 'AI ADD COMMENT & CONTEXT'] })] })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex gap-2", children: [(0, jsx_runtime_1.jsx)("input", { type: "text", value: photoCommentDraft, onChange: (e) => setPhotoCommentDraft(e.target.value), placeholder: "Leave a comment directly on this memory...", className: "flex-1 border border-[#141413]/40 bg-white px-3 py-2 text-sm" }), (0, jsx_runtime_1.jsx)("button", { type: "button", disabled: photoBusy || !photoCommentDraft.trim(), onClick: handleAddManualPhotoComment, className: "pressable border border-[#141413] bg-[#EAE4D7] px-3.5 py-2 font-mono text-[11px] font-bold uppercase", children: "COMMENT" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-1.5 pt-2 border-t border-[#141413]/15", children: [(0, jsx_runtime_1.jsxs)("div", { className: "font-mono text-[10px] uppercase tracking-[0.15em] text-[#5E5A50]", children: ["EXISTING COMMENTS (", activeMem.comments?.length || 0, ")"] }), (activeMem.comments || []).length === 0 ? ((0, jsx_runtime_1.jsx)("p", { className: "font-mono text-xs text-[#827C70]", children: "No comments yet on this frame." })) : ((activeMem.comments || []).map((c) => ((0, jsx_runtime_1.jsxs)("div", { className: "border border-[#141413]/20 bg-white px-3 py-2 text-xs", children: [(0, jsx_runtime_1.jsxs)("span", { className: "font-mono font-bold text-[#A84735]", children: [c.author, ": "] }), (0, jsx_runtime_1.jsx)("span", { children: c.text })] }, c.id))))] })] }))] }), (0, jsx_runtime_1.jsxs)("div", { className: "lg:col-span-5 border border-[#141413] bg-[#FBF9F4] p-5 space-y-4 shadow-[4px_4px_0px_#141413]", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between", children: [(0, jsx_runtime_1.jsx)("h2", { className: "font-serif text-2xl font-bold", children: "Chat \u2192 Gazette Press" }), (0, jsx_runtime_1.jsx)(lucide_react_1.Newspaper, { size: 18, className: "text-[#A84735]" })] }), (0, jsx_runtime_1.jsx)("p", { className: "text-sm text-[#33312B] leading-relaxed", children: "Have Kimi / Slappy Bestie spin your recent Sanctuary conversations and inside jokes into a published broadsheet article on 03 The Gazette." }), (0, jsx_runtime_1.jsx)("textarea", { rows: 3, value: gazetteTopic, onChange: (e) => setGazetteTopic(e.target.value), placeholder: "Optional headline angle (leave blank to auto-pull directly from recent chats)...", className: "w-full border border-[#141413]/40 bg-white p-3 text-sm" }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap gap-2", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", disabled: gazetteBusy, onClick: handlePublishGazetteFromChats, className: "pressable bg-[#141413] text-[#D9F044] px-4 py-2.5 font-mono text-xs font-bold uppercase inline-flex items-center gap-1.5", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Newspaper, { size: 14 }), (0, jsx_runtime_1.jsx)("span", { children: gazetteBusy ? 'PRINTING...' : 'PUBLISH NEWS FROM CHATS' })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => onNavigateSection('gazette'), className: "pressable border border-[#141413] bg-white px-3.5 py-2.5 font-mono text-xs font-bold uppercase inline-flex items-center gap-1", children: [(0, jsx_runtime_1.jsx)("span", { children: "OPEN GAZETTE" }), " ", (0, jsx_runtime_1.jsx)(lucide_react_1.ArrowUpRight, { size: 13 })] })] })] })] })), tab === 'sections' && ((0, jsx_runtime_1.jsxs)("section", { className: "grid grid-cols-1 lg:grid-cols-12 gap-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "lg:col-span-6 border border-[#141413] bg-[#FBF9F4] p-5 space-y-4 shadow-[4px_4px_0px_#141413]", children: [(0, jsx_runtime_1.jsx)("h2", { className: "font-serif text-2xl font-bold", children: "AI Section Architect (From Your Chats)" }), (0, jsx_runtime_1.jsx)("p", { className: "text-sm text-[#33312B]", children: "Tell Bestie what kind of new magazine section to build out of your conversations & photos (e.g. \u201COur 2 AM Food Rankings\u201D, \u201CDate Ideas From This Week\u201D, or \u201CNairobi Rainy Day Almanac\u201D). It appears immediately in navigation." }), (0, jsx_runtime_1.jsx)("textarea", { rows: 3, value: aiSectionPrompt, onChange: (e) => setAiSectionPrompt(e.target.value), placeholder: "Describe the new UI section you want AI to invent & populate from your real chats...", className: "w-full border border-[#141413]/40 bg-white p-3 text-sm" }), (0, jsx_runtime_1.jsxs)("button", { type: "button", disabled: generatingSection, onClick: handleGenerateAISection, className: "pressable bg-[#141413] text-[#D9F044] px-4 py-2.5 font-mono text-xs font-bold uppercase inline-flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Sparkles, { size: 14 }), (0, jsx_runtime_1.jsx)("span", { children: generatingSection ? 'GENERATING UI SECTION...' : 'CREATE UI SECTION WITH AI' })] }), (0, jsx_runtime_1.jsxs)("div", { className: "pt-4 border-t border-[#141413]/20 space-y-2.5", children: [(0, jsx_runtime_1.jsxs)("div", { className: "font-mono text-[10px] uppercase tracking-[0.16em] text-[#5E5A50] font-bold", children: ["LIVE CUSTOM SECTIONS (", customSections.length, ")"] }), customSections.length === 0 ? ((0, jsx_runtime_1.jsx)("p", { className: "font-mono text-xs text-[#827C70]", children: "No custom sections created yet." })) : (customSections.map((sec) => ((0, jsx_runtime_1.jsxs)("div", { className: "border border-[#141413] bg-white p-3 flex items-center justify-between gap-2", children: [(0, jsx_runtime_1.jsxs)("div", { className: "min-w-0", children: [(0, jsx_runtime_1.jsxs)("div", { className: "font-serif text-lg font-bold truncate", children: [sec.num, " ", sec.title] }), (0, jsx_runtime_1.jsxs)("div", { className: "font-mono text-[10px] text-[#5E5A50] truncate", children: [sec.layout.toUpperCase(), " \u00B7 ", sec.blocks.length, " blocks \u00B7 ", sec.createdBy] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-1.5 shrink-0", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => onNavigateSection(sec.id), className: "pressable border border-[#141413] bg-[#D9F044] px-2.5 py-1 font-mono text-[10px] font-bold uppercase", children: "VIEW" }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => handleDeleteSection(sec.id), className: "p-1.5 border border-[#B52D28]/40 text-[#B52D28] hover:bg-[#B52D28] hover:text-white", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Trash2, { size: 13 }) })] })] }, sec.id))))] })] }), (0, jsx_runtime_1.jsxs)("form", { onSubmit: handleCreateManualSection, className: "lg:col-span-6 border border-[#141413] bg-[#FBF9F4] p-5 space-y-3 shadow-[4px_4px_0px_#141413]", children: [(0, jsx_runtime_1.jsx)("h2", { className: "font-serif text-2xl font-bold", children: "Manual Custom Section Builder" }), (0, jsx_runtime_1.jsx)("input", { type: "text", value: manualTitle, onChange: (e) => setManualTitle(e.target.value), placeholder: "Section Title (e.g. Sunday Bucket List)", className: "w-full border border-[#141413]/40 bg-white px-3 py-2 text-sm" }), (0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2", children: [(0, jsx_runtime_1.jsx)("input", { type: "text", value: manualSubtitle, onChange: (e) => setManualSubtitle(e.target.value), placeholder: "Subtitle", className: "border border-[#141413]/40 bg-white px-3 py-2 text-sm" }), (0, jsx_runtime_1.jsxs)("select", { value: manualLayout, onChange: (e) => setManualLayout(e.target.value), className: "border border-[#141413]/40 bg-white px-3 py-2 font-mono text-xs", children: [(0, jsx_runtime_1.jsx)("option", { value: "scrapbook", children: "Layout: Scrapbook Cards" }), (0, jsx_runtime_1.jsx)("option", { value: "broadsheet", children: "Layout: Newspaper Columns" }), (0, jsx_runtime_1.jsx)("option", { value: "manifesto", children: "Layout: Split Manifesto" }), (0, jsx_runtime_1.jsx)("option", { value: "dispatch", children: "Layout: Editorial Dispatch" })] })] }), (0, jsx_runtime_1.jsx)("input", { type: "text", value: manualHeading, onChange: (e) => setManualHeading(e.target.value), placeholder: "First Block Heading", className: "w-full border border-[#141413]/40 bg-white px-3 py-2 text-sm" }), (0, jsx_runtime_1.jsx)("textarea", { rows: 4, value: manualBody, onChange: (e) => setManualBody(e.target.value), placeholder: "Content copy...", className: "w-full border border-[#141413]/40 bg-white p-3 text-sm" }), (0, jsx_runtime_1.jsx)("button", { type: "submit", className: "pressable bg-[#141413] text-[#F3EFE6] px-4 py-2.5 font-mono text-xs font-bold uppercase", children: "ADD SECTION TO MAGAZINE" })] })] })), tab === 'security' && ((0, jsx_runtime_1.jsxs)("section", { className: "grid grid-cols-1 lg:grid-cols-12 gap-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "lg:col-span-5 space-y-6", children: [(0, jsx_runtime_1.jsxs)("form", { onSubmit: handleSaveChatLock, className: "border border-[#141413] bg-[#FBF9F4] p-5 space-y-4 shadow-[4px_4px_0px_#141413]", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between", children: [(0, jsx_runtime_1.jsx)("h2", { className: "font-serif text-2xl font-bold", children: "Sanctuary Chat Lock Code" }), (0, jsx_runtime_1.jsx)(lucide_react_1.Lock, { size: 18, className: "text-[#A84735]" })] }), (0, jsx_runtime_1.jsxs)("label", { className: "flex items-center gap-2.5 font-mono text-xs font-bold cursor-pointer", children: [(0, jsx_runtime_1.jsx)("input", { type: "checkbox", checked: lockEnabled, onChange: (e) => setLockEnabled(e.target.checked) }), (0, jsx_runtime_1.jsx)("span", { children: "REQUIRE PASSCODE WHEN OPENING CHAT" })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5E5A50] mb-1", children: "NEW LOCK CODE (MIN 3 DIGITS / CHARS)" }), (0, jsx_runtime_1.jsx)("input", { type: "password", value: lockNewCode, onChange: (e) => setLockNewCode(e.target.value), placeholder: "Leave blank to keep existing PIN", className: "w-full border border-[#141413]/40 bg-white px-3 py-2 font-mono text-sm" })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5E5A50] mb-1", children: "LOCK SCREEN HINT" }), (0, jsx_runtime_1.jsx)("input", { type: "text", value: lockHint, onChange: (e) => setLockHint(e.target.value), className: "w-full border border-[#141413]/40 bg-white px-3 py-2 font-mono text-xs" })] }), (0, jsx_runtime_1.jsx)("button", { type: "submit", disabled: savingLock, className: "pressable bg-[#141413] text-[#D9F044] px-4 py-2.5 font-mono text-xs font-bold uppercase w-full", children: savingLock ? 'UPDATING...' : 'SAVE CHAT LOCK' })] }), (0, jsx_runtime_1.jsxs)("div", { className: "border border-[#B52D28] bg-[#B52D28]/5 p-5 space-y-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2 font-mono text-xs font-bold text-[#B52D28]", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.AlertTriangle, { size: 15 }), " CHAT ARCHIVE MAINTENANCE"] }), !confirmClearChat ? ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setConfirmClearChat(true), className: "pressable border border-[#B52D28] text-[#B52D28] px-3.5 py-2 font-mono text-xs font-bold uppercase", children: "CLEAR PERSISTENT CHAT LOG" })) : ((0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: handleClearChatHistory, className: "pressable bg-[#B52D28] text-white px-3.5 py-2 font-mono text-xs font-bold uppercase", children: "CONFIRM ERASE ALL CHATS" }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setConfirmClearChat(false), className: "px-3 py-2 font-mono text-xs border border-[#141413]/30", children: "CANCEL" })] }))] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "lg:col-span-7 border border-[#141413] bg-[#FBF9F4] p-5 space-y-5 shadow-[4px_4px_0px_#141413]", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between", children: [(0, jsx_runtime_1.jsx)("h2", { className: "font-serif text-2xl font-bold", children: "User-Specific Logins & Passwords" }), (0, jsx_runtime_1.jsx)(lucide_react_1.Users, { size: 18 })] }), (0, jsx_runtime_1.jsx)("div", { className: "space-y-2", children: overview?.users.map((u) => ((0, jsx_runtime_1.jsxs)("div", { className: "border border-[#141413]/30 bg-white p-3 flex flex-wrap items-center justify-between gap-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-3 min-w-0", children: [(0, jsx_runtime_1.jsx)("img", { src: u.avatarPhoto, alt: u.displayName, className: "w-10 h-10 object-cover border border-[#141413]/30" }), (0, jsx_runtime_1.jsxs)("div", { className: "min-w-0", children: [(0, jsx_runtime_1.jsxs)("div", { className: "font-serif font-bold text-base truncate flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)("span", { children: u.displayName }), u.isAdmin && ((0, jsx_runtime_1.jsx)("span", { className: "font-mono text-[9px] px-1.5 py-0.5 bg-[#D9F044] border border-[#141413]", children: "ADMIN" }))] }), (0, jsx_runtime_1.jsxs)("div", { className: "font-mono text-[10px] text-[#5E5A50]", children: ["@", u.username, " \u00B7 Role: ", u.role] })] })] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setUserForm({
                                                id: u.id,
                                                username: u.username,
                                                displayName: u.displayName,
                                                role: u.role,
                                                isAdmin: u.isAdmin,
                                                bio: u.bio,
                                                newPassword: '',
                                            }), className: "pressable border border-[#141413] bg-[#EAE4D7] px-2.5 py-1 font-mono text-[10px] font-bold uppercase", children: "EDIT / RESET PASS" })] }, u.id))) }), (0, jsx_runtime_1.jsxs)("form", { onSubmit: handleSaveUser, className: "border-t border-[#141413]/20 pt-4 space-y-3", children: [(0, jsx_runtime_1.jsx)("div", { className: "font-mono text-[10px] uppercase tracking-[0.16em] text-[#A84735] font-bold", children: userForm.id ? `EDITING @${userForm.username}` : 'CREATE NEW LOGIN OR UPDATE EXISTING' }), (0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5", children: [(0, jsx_runtime_1.jsx)("input", { type: "text", required: true, value: userForm.username, onChange: (e) => setUserForm({ ...userForm, username: e.target.value }), placeholder: "username (e.g. mr.slappy)", className: "border border-[#141413]/40 bg-white px-3 py-2 font-mono text-xs" }), (0, jsx_runtime_1.jsx)("input", { type: "text", required: true, value: userForm.displayName, onChange: (e) => setUserForm({ ...userForm, displayName: e.target.value }), placeholder: "Display Name", className: "border border-[#141413]/40 bg-white px-3 py-2 text-sm" }), (0, jsx_runtime_1.jsxs)("select", { value: userForm.role, onChange: (e) => setUserForm({ ...userForm, role: e.target.value }), className: "border border-[#141413]/40 bg-white px-3 py-2 font-mono text-xs", children: [(0, jsx_runtime_1.jsx)("option", { value: "Mr. Slappy", children: "Couple Persona: Mr. Slappy" }), (0, jsx_runtime_1.jsx)("option", { value: "Mrs. Slappy", children: "Couple Persona: Mrs. Slappy" })] }), (0, jsx_runtime_1.jsx)("input", { type: "password", value: userForm.newPassword, onChange: (e) => setUserForm({ ...userForm, newPassword: e.target.value }), placeholder: userForm.id ? 'New password (optional)' : 'Password (min 3 chars)', className: "border border-[#141413]/40 bg-white px-3 py-2 font-mono text-xs" })] }), (0, jsx_runtime_1.jsx)("input", { type: "text", value: userForm.bio, onChange: (e) => setUserForm({ ...userForm, bio: e.target.value }), placeholder: "Short couple bio...", className: "w-full border border-[#141413]/40 bg-white px-3 py-2 text-sm" }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [(0, jsx_runtime_1.jsxs)("label", { className: "inline-flex items-center gap-2 font-mono text-xs cursor-pointer", children: [(0, jsx_runtime_1.jsx)("input", { type: "checkbox", checked: userForm.isAdmin, onChange: (e) => setUserForm({ ...userForm, isAdmin: e.target.checked }) }), (0, jsx_runtime_1.jsx)("span", { children: "Grant Admin Dashboard privileges" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex gap-2", children: [userForm.id && ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setUserForm({
                                                            id: '',
                                                            username: '',
                                                            displayName: '',
                                                            role: 'Mr. Slappy',
                                                            isAdmin: false,
                                                            bio: '',
                                                            newPassword: '',
                                                        }), className: "px-3 py-2 font-mono text-xs border border-[#141413]/30", children: "CANCEL" })), (0, jsx_runtime_1.jsxs)("button", { type: "submit", className: "pressable bg-[#141413] text-[#D9F044] px-4 py-2 font-mono text-xs font-bold uppercase inline-flex items-center gap-1", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Check, { size: 13 }), " SAVE ACCOUNT"] })] })] })] })] })] }))] }));
};
exports.AdminDashboardSection = AdminDashboardSection;
