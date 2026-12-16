"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PixelSection = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const lucide_react_1 = require("lucide-react");
const petLogic_1 = require("../../utils/petLogic");
const audioEngine_1 = require("../../utils/audioEngine");
const UserIdentityContext_1 = require("../../context/UserIdentityContext");
function floatToInt16Base64(float32) {
    const int16 = new Int16Array(float32.length);
    for (let i = 0; i < float32.length; i++) {
        const s = Math.max(-1, Math.min(1, float32[i]));
        int16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    const bytes = new Uint8Array(int16.buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}
function base64ToFloat32(base64) {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    const int16 = new Int16Array(bytes.buffer);
    const float32 = new Float32Array(int16.length);
    for (let i = 0; i < int16.length; i++) {
        float32[i] = int16[i] / 0x8000;
    }
    return float32;
}
const PixelSection = ({ petMood, onUpdateMood, onSelectTrack, onOpenGames, }) => {
    const { identity, partner, profile } = (0, UserIdentityContext_1.useUserIdentity)();
    // Text Chat State
    const [messages, setMessages] = (0, react_1.useState)([
        {
            id: 'welcome_1',
            sender: 'pet',
            text: "Good evening, Mr. & Mrs. Slappy. I've curled up near the record sleeve stack — want music, a playful roast, or a live voice chat?",
            time: 'Just now',
        },
    ]);
    const [inputText, setInputText] = (0, react_1.useState)('');
    const [isLoading, setIsLoading] = (0, react_1.useState)(false);
    const chatEndRef = (0, react_1.useRef)(null);
    (0, react_1.useEffect)(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);
    const handleSendMessage = async (presetText) => {
        const text = (presetText || inputText).trim();
        if (!text || isLoading)
            return;
        const userMsg = {
            id: String(Date.now()),
            sender: 'user',
            text,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, userMsg]);
        setInputText('');
        setIsLoading(true);
        try {
            const history = messages.slice(-4).map((m) => ({
                role: m.sender === 'user' ? 'user' : 'model',
                text: m.text,
            }));
            const res = await fetch('/api/pet/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: text,
                    mood: petMood,
                    currentMode: 'chill',
                    history,
                    userRole: identity,
                    partnerRole: partner,
                }),
            });
            const data = await res.json();
            const replyText = String(data.reply || "I'm enjoying the quiet vibe right here with you two.");
            setMessages((prev) => [
                ...prev,
                {
                    id: String(Date.now() + 1),
                    sender: 'pet',
                    text: replyText,
                    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                },
            ]);
            if (Array.isArray(data.toolCalls)) {
                for (const tc of data.toolCalls) {
                    if (tc.name === 'change_lighting' && tc.args?.mode) {
                        if (tc.args.mode === 'turn_up')
                            onSelectTrack('cyber_rave');
                        else if (tc.args.mode === 'late_night')
                            onSelectTrack('sunset_balcony');
                        else if (tc.args.mode === 'chaos')
                            onSelectTrack('chaos_groove');
                        else
                            onSelectTrack('bed_peace_vibe');
                    }
                    else if (tc.name === 'start_game' && tc.args?.gameType) {
                        if (tc.args.gameType === 'truth_or_dare')
                            onOpenGames('truth_dare');
                        else if (tc.args.gameType === 'roast_battle')
                            onOpenGames('roast');
                        else
                            onOpenGames('trivia');
                    }
                }
            }
            onUpdateMood((0, petLogic_1.applyPetInteraction)(petMood, 'chat'));
        }
        catch {
            setMessages((prev) => [
                ...prev,
                {
                    id: String(Date.now() + 1),
                    sender: 'pet',
                    text: 'Lost the connection for a beat — try sending that note again.',
                    time: 'Just now',
                },
            ]);
        }
        finally {
            setIsLoading(false);
        }
    };
    const handleQuickInteraction = (type) => {
        onUpdateMood((0, petLogic_1.applyPetInteraction)(petMood, type));
        audioEngine_1.audioEngine.playSfx(type === 'pet' ? 'purr' : 'pop');
        const copy = type === 'pet'
            ? '*purrs warmly* Nothing beats afternoon scritches while the kettle whistles.'
            : type === 'feed'
                ? '*happily crunches snack* Ready for dessert trivia whenever you two are.'
                : '*does a slow waltz by the turntable* Turn Side A up a notch!';
        setMessages((prev) => [
            ...prev,
            {
                id: String(Date.now()),
                sender: 'pet',
                text: copy,
                time: 'Just now',
            },
        ]);
    };
    // ==================== INLINE LIVE VOICE STATE ====================
    const [voiceStatus, setVoiceStatus] = (0, react_1.useState)('idle');
    const [voiceError, setVoiceError] = (0, react_1.useState)(null);
    const [isMicMuted, setIsMicMuted] = (0, react_1.useState)(false);
    const [transcripts, setTranscripts] = (0, react_1.useState)([]);
    const wsRef = (0, react_1.useRef)(null);
    const inputCtxRef = (0, react_1.useRef)(null);
    const outputCtxRef = (0, react_1.useRef)(null);
    const streamRef = (0, react_1.useRef)(null);
    const processorRef = (0, react_1.useRef)(null);
    const isMutedRef = (0, react_1.useRef)(false);
    const nextStartTimeRef = (0, react_1.useRef)(0);
    const activeSourcesRef = (0, react_1.useRef)([]);
    (0, react_1.useEffect)(() => {
        isMutedRef.current = isMicMuted;
    }, [isMicMuted]);
    const clearPlaybackQueue = (0, react_1.useCallback)(() => {
        activeSourcesRef.current.forEach((src) => {
            try {
                src.stop();
            }
            catch {
                // Ignore already stopped
            }
        });
        activeSourcesRef.current = [];
        nextStartTimeRef.current = outputCtxRef.current ? outputCtxRef.current.currentTime : 0;
    }, []);
    const schedulePcm24kChunk = (0, react_1.useCallback)((base64Audio) => {
        const ctx = outputCtxRef.current;
        if (!ctx)
            return;
        if (ctx.state === 'suspended')
            void ctx.resume();
        const samples = base64ToFloat32(base64Audio);
        const buffer = ctx.createBuffer(1, samples.length, 24000);
        buffer.getChannelData(0).set(samples);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        const startTime = Math.max(ctx.currentTime + 0.02, nextStartTimeRef.current);
        source.start(startTime);
        nextStartTimeRef.current = startTime + buffer.duration;
        activeSourcesRef.current.push(source);
        source.onended = () => {
            activeSourcesRef.current = activeSourcesRef.current.filter((s) => s !== source);
        };
    }, []);
    const stopVoiceSession = (0, react_1.useCallback)(() => {
        clearPlaybackQueue();
        if (processorRef.current) {
            processorRef.current.disconnect();
            processorRef.current.onaudioprocess = null;
            processorRef.current = null;
        }
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((t) => t.stop());
            streamRef.current = null;
        }
        if (inputCtxRef.current) {
            void inputCtxRef.current.close();
            inputCtxRef.current = null;
        }
        if (outputCtxRef.current) {
            void outputCtxRef.current.close();
            outputCtxRef.current = null;
        }
        if (wsRef.current) {
            try {
                wsRef.current.close();
            }
            catch {
                // Already closed
            }
            wsRef.current = null;
        }
        setVoiceStatus('idle');
    }, [clearPlaybackQueue]);
    (0, react_1.useEffect)(() => {
        return () => stopVoiceSession();
    }, [stopVoiceSession]);
    const startVoiceCall = (0, react_1.useCallback)(async () => {
        setVoiceError(null);
        setVoiceStatus('connecting');
        audioEngine_1.audioEngine.playSfx('pop');
        try {
            const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
            const ws = new WebSocket(`${protocol}//${window.location.host}/live`);
            wsRef.current = ws;
            const outputCtx = new AudioContext({ sampleRate: 24000 });
            outputCtxRef.current = outputCtx;
            nextStartTimeRef.current = outputCtx.currentTime;
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;
            const inputCtx = new AudioContext({ sampleRate: 16000 });
            inputCtxRef.current = inputCtx;
            const source = inputCtx.createMediaStreamSource(stream);
            const processor = inputCtx.createScriptProcessor(4096, 1, 1);
            processorRef.current = processor;
            source.connect(processor);
            processor.connect(inputCtx.destination);
            processor.onaudioprocess = (e) => {
                if (isMutedRef.current)
                    return;
                const activeWs = wsRef.current;
                if (!activeWs || activeWs.readyState !== WebSocket.OPEN)
                    return;
                const base64 = floatToInt16Base64(e.inputBuffer.getChannelData(0));
                activeWs.send(JSON.stringify({ audio: base64 }));
            };
            ws.onmessage = (event) => {
                try {
                    const msg = JSON.parse(event.data);
                    if (msg.ready)
                        setVoiceStatus('connected');
                    if (msg.audio)
                        schedulePcm24kChunk(msg.audio);
                    if (msg.interrupted)
                        clearPlaybackQueue();
                    if (msg.inputTranscript) {
                        setTranscripts((prev) => [
                            ...prev.slice(-10),
                            { id: `u_${Date.now()}_${Math.random()}`, speaker: 'You', text: msg.inputTranscript },
                        ]);
                    }
                    if (msg.outputTranscript) {
                        setTranscripts((prev) => [
                            ...prev.slice(-10),
                            { id: `p_${Date.now()}_${Math.random()}`, speaker: 'Pixel', text: msg.outputTranscript },
                        ]);
                    }
                    if (msg.error) {
                        setVoiceError(String(msg.error));
                        setVoiceStatus('error');
                    }
                }
                catch {
                    // Ignore invalid socket JSON
                }
            };
            ws.onerror = () => {
                setVoiceError('Live voice channel interrupted.');
                setVoiceStatus('error');
            };
            ws.onclose = () => {
                setVoiceStatus((prev) => (prev === 'error' ? 'error' : 'idle'));
            };
        }
        catch (err) {
            stopVoiceSession();
            setVoiceError(err?.message || 'Microphone permission or audio device unavailable.');
            setVoiceStatus('error');
        }
    }, [clearPlaybackQueue, schedulePcm24kChunk, stopVoiceSession]);
    return ((0, jsx_runtime_1.jsxs)("div", { className: "max-w-5xl mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-10", children: [(0, jsx_runtime_1.jsxs)("div", { className: "space-y-2.5", children: [(0, jsx_runtime_1.jsx)("div", { className: "editorial-kicker", children: "06 / Pixel" }), (0, jsx_runtime_1.jsx)("h1", { className: "font-display text-3xl sm:text-5xl font-normal tracking-tight text-[#1F1B18]", children: "A quiet word with our companion." }), (0, jsx_runtime_1.jsx)("p", { className: "text-sm sm:text-[15px] text-[#5C534D]", children: "Daily check-ins, affectionate teases, and live voice conversations." })] }), (0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-8 items-start", children: [(0, jsx_runtime_1.jsxs)("div", { className: "lg:col-span-5 space-y-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "editorial-card p-6 space-y-5", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-3.5 border-b border-[#EAE1D8] pb-4", children: [(0, jsx_runtime_1.jsx)("div", { className: "w-11 h-11 rounded-full bg-[#F5EFEA] border border-[#DDD2C7] flex items-center justify-center text-[#7D3C46]", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Bot, { size: 20 }) }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("h2", { className: "font-display text-xl text-[#1F1B18]", children: "Pixel" }), (0, jsx_runtime_1.jsx)("p", { className: "text-xs text-[#8A8078]", children: "Companion \u00B7 Always awake past midnight" })] })] }), (0, jsx_runtime_1.jsx)("div", { className: "space-y-3 text-xs", children: [
                                            { label: 'Happiness', val: petMood.happiness },
                                            { label: 'Energy', val: petMood.energy },
                                            { label: 'Affection', val: petMood.affection },
                                            { label: 'Playfulness', val: petMood.playfulness },
                                        ].map((m) => ((0, jsx_runtime_1.jsxs)("div", { className: "space-y-1", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex justify-between text-[#5C534D]", children: [(0, jsx_runtime_1.jsx)("span", { children: m.label }), (0, jsx_runtime_1.jsxs)("span", { className: "font-mono text-[#1F1B18]", children: [m.val, "%"] })] }), (0, jsx_runtime_1.jsx)("div", { className: "w-full h-1.5 bg-[#EAE1D8] rounded-full overflow-hidden", children: (0, jsx_runtime_1.jsx)("div", { className: "h-full bg-[#7D3C46] transition-all duration-300", style: { width: `${m.val}%` } }) })] }, m.label))) }), (0, jsx_runtime_1.jsxs)("div", { className: "pt-2 flex flex-wrap gap-2", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => handleQuickInteraction('pet'), className: "px-3 py-1.5 rounded border border-[#D8CEC4] bg-white hover:border-[#7D3C46] text-xs font-medium text-[#1F1B18] flex items-center gap-1.5 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Heart, { size: 12, className: "text-[#7D3C46]" }), (0, jsx_runtime_1.jsx)("span", { children: "Scritches" })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => handleQuickInteraction('feed'), className: "px-3 py-1.5 rounded border border-[#D8CEC4] bg-white hover:border-[#7D3C46] text-xs font-medium text-[#1F1B18] flex items-center gap-1.5 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Coffee, { size: 12, className: "text-[#7D3C46]" }), (0, jsx_runtime_1.jsx)("span", { children: "Share Treat" })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => handleQuickInteraction('dance'), className: "px-3 py-1.5 rounded border border-[#D8CEC4] bg-white hover:border-[#7D3C46] text-xs font-medium text-[#1F1B18] flex items-center gap-1.5 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Music2, { size: 12, className: "text-[#7D3C46]" }), (0, jsx_runtime_1.jsx)("span", { children: "Dance" })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => void handleSendMessage('Roast us gently based on our memories!'), className: "px-3 py-1.5 rounded border border-[#D8CEC4] bg-white hover:border-[#7D3C46] text-xs font-medium text-[#1F1B18] flex items-center gap-1.5 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Flame, { size: 12, className: "text-[#7D3C46]" }), (0, jsx_runtime_1.jsx)("span", { children: "Tease Us" })] })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "editorial-card p-6 space-y-4", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between gap-2", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("div", { className: "editorial-kicker text-[#7D3C46]", children: "Voice Line" }), (0, jsx_runtime_1.jsx)("h3", { className: "font-display text-lg text-[#1F1B18]", children: "Call Pixel Live" })] }), voiceStatus === 'connected' ? ((0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-1.5", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setIsMicMuted((prev) => !prev), className: "px-3 py-1.5 rounded border border-[#D8CEC4] bg-white text-xs font-medium text-[#1F1B18] flex items-center gap-1 cursor-pointer", children: [isMicMuted ? (0, jsx_runtime_1.jsx)(lucide_react_1.MicOff, { size: 12 }) : (0, jsx_runtime_1.jsx)(lucide_react_1.Mic, { size: 12 }), (0, jsx_runtime_1.jsx)("span", { children: isMicMuted ? 'Unmute' : 'Mute' })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: stopVoiceSession, className: "px-3 py-1.5 rounded bg-[#7D3C46] text-white text-xs font-medium flex items-center gap-1 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.PhoneOff, { size: 12 }), (0, jsx_runtime_1.jsx)("span", { children: "End" })] })] })) : ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: startVoiceCall, disabled: voiceStatus === 'connecting', "data-testid": "pixel-voice-call-btn", className: "px-4 py-2 rounded bg-[#26201C] hover:bg-[#3A312B] disabled:opacity-50 text-[#FAF7F2] text-xs font-medium flex items-center gap-1.5 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.PhoneCall, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: voiceStatus === 'connecting' ? 'Connecting...' : 'Start Voice Call' })] }))] }), voiceError && ((0, jsx_runtime_1.jsx)("p", { className: "text-xs text-[#7D3C46] bg-[#FAF0F0] border border-[#E5CCCC] p-2.5 rounded", children: voiceError })), (0, jsx_runtime_1.jsx)("div", { className: "bg-[#F5EFEA] border border-[#E4DAD1] rounded p-3 space-y-1.5 min-h-[96px] max-h-40 overflow-y-auto text-xs", children: transcripts.length === 0 ? ((0, jsx_runtime_1.jsx)("p", { className: "text-[#8A8078] text-center py-6", children: "Open a live two-way voice call to speak aloud with Pixel." })) : (transcripts.map((t) => ((0, jsx_runtime_1.jsxs)("div", { className: "text-[#3B332E]", children: [(0, jsx_runtime_1.jsxs)("span", { className: "font-semibold text-[#7D3C46]", children: [t.speaker, ": "] }), (0, jsx_runtime_1.jsx)("span", { children: t.text })] }, t.id)))) })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "lg:col-span-7 editorial-card flex flex-col h-[560px]", children: [(0, jsx_runtime_1.jsxs)("div", { className: "px-6 py-4 border-b border-[#EAE1D8] flex items-center justify-between", children: [(0, jsx_runtime_1.jsx)("span", { className: "editorial-kicker", children: "Written Exchange" }), (0, jsx_runtime_1.jsx)("span", { className: "text-xs text-[#8A8078]", children: "Direct Note" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex-1 overflow-y-auto p-6 space-y-4", children: [messages.map((m) => ((0, jsx_runtime_1.jsxs)("div", { className: `flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`, children: [(0, jsx_runtime_1.jsx)("div", { className: `max-w-[84%] rounded px-4 py-3 text-sm leading-relaxed ${m.sender === 'user'
                                                    ? 'bg-[#26201C] text-[#FAF7F2]'
                                                    : 'bg-[#F5EFEA] border border-[#E4DAD1] text-[#1F1B18]'}`, children: m.text }), (0, jsx_runtime_1.jsx)("span", { className: "text-[10px] text-[#8A8078] mt-1", children: m.time })] }, m.id))), isLoading && ((0, jsx_runtime_1.jsx)("div", { className: "text-xs text-[#7D3C46] italic", children: "Pixel is writing back..." })), (0, jsx_runtime_1.jsx)("div", { ref: chatEndRef })] }), (0, jsx_runtime_1.jsxs)("form", { onSubmit: (e) => {
                                    e.preventDefault();
                                    void handleSendMessage();
                                }, className: "p-4 border-t border-[#EAE1D8] bg-[#F8F4EF] flex items-center gap-2.5", children: [(0, jsx_runtime_1.jsx)("input", { type: "text", value: inputText, onChange: (e) => setInputText(e.target.value), placeholder: "Write a note to Pixel...", className: "flex-1 editorial-input px-3.5 py-2.5 text-sm rounded" }), (0, jsx_runtime_1.jsxs)("button", { type: "submit", disabled: !inputText.trim() || isLoading, className: "px-4 py-2.5 bg-[#26201C] hover:bg-[#3A312B] disabled:opacity-40 text-[#FAF7F2] text-xs font-medium rounded flex items-center gap-1.5 cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Send, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: "Send" })] })] })] })] })] }));
};
exports.PixelSection = PixelSection;
