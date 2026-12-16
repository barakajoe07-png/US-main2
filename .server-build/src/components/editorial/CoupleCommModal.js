"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CoupleCommModal = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const lucide_react_1 = require("lucide-react");
const coupleComm_1 = require("../../utils/coupleComm");
const UserIdentityContext_1 = require("../../context/UserIdentityContext");
const CoupleCommModal = ({ isOpen, onClose, onNavigateSection, }) => {
    const { identity: myIdentity, partner: partnerIdentity, switchIdentity: handleSwitchIdentity } = (0, UserIdentityContext_1.useUserIdentity)();
    const [messages, setMessages] = (0, react_1.useState)([]);
    const [inputText, setInputText] = (0, react_1.useState)('');
    const [isTyping, setIsTyping] = (0, react_1.useState)(false);
    const [partnerIsTyping, setPartnerIsTyping] = (0, react_1.useState)(false);
    const [activeImageZoom, setActiveImageZoom] = (0, react_1.useState)(null);
    const [bestieThinking, setBestieThinking] = (0, react_1.useState)(false);
    // Chat Lock State
    const [lockEnabled, setLockEnabled] = (0, react_1.useState)(false);
    const [isChatUnlocked, setIsChatUnlocked] = (0, react_1.useState)(true);
    const [lockHint, setLockHint] = (0, react_1.useState)('');
    const [lockPinInput, setLockPinInput] = (0, react_1.useState)('');
    const [lockError, setLockError] = (0, react_1.useState)(null);
    const [checkingLock, setCheckingLock] = (0, react_1.useState)(false);
    const unlockedSessionRef = (0, react_1.useRef)(false);
    // Check chat lock whenever modal opens
    (0, react_1.useEffect)(() => {
        if (!isOpen)
            return;
        fetch('/api/chat-lock/status')
            .then((r) => (r.ok ? r.json() : null))
            .then((data) => {
            if (!data)
                return;
            setLockEnabled(Boolean(data.enabled));
            setLockHint(data.hint || '');
            if (data.enabled && !unlockedSessionRef.current) {
                setIsChatUnlocked(false);
            }
            else {
                setIsChatUnlocked(true);
            }
        })
            .catch(() => { });
    }, [isOpen]);
    const handleUnlockSubmit = async (e, codeOverride) => {
        e?.preventDefault();
        const codeToCheck = (codeOverride ?? lockPinInput).trim();
        if (!codeToCheck)
            return;
        setCheckingLock(true);
        setLockError(null);
        try {
            const res = await fetch('/api/chat-lock/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code: codeToCheck }),
            });
            const data = await res.json();
            if (res.ok && data.valid) {
                unlockedSessionRef.current = true;
                setIsChatUnlocked(true);
                setLockPinInput('');
                setLockError(null);
            }
            else {
                setLockError(data.error || 'Incorrect code.');
                setLockPinInput('');
            }
        }
        catch {
            setLockError('Could not verify code right now.');
        }
        finally {
            setCheckingLock(false);
        }
    };
    const handleLockChatNow = () => {
        unlockedSessionRef.current = false;
        setIsChatUnlocked(false);
        setLockPinInput('');
        setLockError(null);
    };
    // Voice Note Recording State
    const [isRecordingAudio, setIsRecordingAudio] = (0, react_1.useState)(false);
    const [recordingSeconds, setRecordingSeconds] = (0, react_1.useState)(0);
    const mediaRecorderRef = (0, react_1.useRef)(null);
    const audioChunksRef = (0, react_1.useRef)([]);
    const recordTimerRef = (0, react_1.useRef)(null);
    // Call State
    const [callState, setCallState] = (0, react_1.useState)(coupleComm_1.coupleCommEngine.callState);
    const [isCallFullscreen, setIsCallFullscreen] = (0, react_1.useState)(false);
    // Video Element Refs
    const localVideoRef = (0, react_1.useRef)(null);
    const remoteVideoRef = (0, react_1.useRef)(null);
    const messagesEndRef = (0, react_1.useRef)(null);
    const fileInputRef = (0, react_1.useRef)(null);
    // Audio Note Playback State
    const [playingAudioId, setPlayingAudioId] = (0, react_1.useState)(null);
    const audioPlayerRef = (0, react_1.useRef)(null);
    // Subscribe to Engine events
    (0, react_1.useEffect)(() => {
        const unsubMsg = coupleComm_1.coupleCommEngine.onMessage((msg) => {
            setMessages((prev) => {
                if (prev.some((m) => m.id === msg.id)) {
                    return prev.map((m) => (m.id === msg.id ? msg : m));
                }
                return [...prev, msg];
            });
        });
        const unsubHistory = coupleComm_1.coupleCommEngine.onHistory((history) => {
            setMessages(history);
        });
        const unsubReaction = coupleComm_1.coupleCommEngine.onReaction(({ messageId, reactions }) => {
            if (!reactions)
                return;
            setMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, reactions } : m)));
        });
        const unsubLock = coupleComm_1.coupleCommEngine.onChatLockUpdate(({ enabled, hint }) => {
            setLockEnabled(enabled);
            setLockHint(hint);
            if (!enabled) {
                setIsChatUnlocked(true);
            }
        });
        const unsubTyping = coupleComm_1.coupleCommEngine.onTyping((data) => {
            if (data.sender !== myIdentity) {
                setPartnerIsTyping(data.isTyping);
            }
        });
        const unsubCall = coupleComm_1.coupleCommEngine.onCallState((state) => {
            setCallState(state);
        });
        const unsubStream = coupleComm_1.coupleCommEngine.onRemoteStream((stream) => {
            if (remoteVideoRef.current) {
                remoteVideoRef.current.srcObject = stream;
            }
        });
        return () => {
            unsubMsg();
            unsubHistory();
            unsubReaction();
            unsubLock();
            unsubTyping();
            unsubCall();
            unsubStream();
        };
    }, [myIdentity]);
    // Also load persistent chat history directly via REST in case socket connected before modal mounted
    (0, react_1.useEffect)(() => {
        if (!isOpen)
            return;
        fetch('/api/couple-messages')
            .then((r) => (r.ok ? r.json() : null))
            .then((data) => {
            if (data && Array.isArray(data.messages)) {
                setMessages(data.messages);
            }
        })
            .catch(() => { });
    }, [isOpen]);
    const handleInviteBestie = async () => {
        if (bestieThinking)
            return;
        const text = inputText.trim();
        if (text) {
            coupleComm_1.coupleCommEngine.sendMessage({ sender: myIdentity, text });
            setInputText('');
            if (isTyping) {
                setIsTyping(false);
                coupleComm_1.coupleCommEngine.sendTyping(myIdentity, false);
            }
        }
        const promptToUse = text ||
            messages
                .slice(-4)
                .map((m) => `${m.sender}: ${m.text || '[media]'}`)
                .join(' | ') ||
            'Hey Bestie, chime in on what we are up to right now!';
        setBestieThinking(true);
        try {
            await fetch('/api/friend/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    promptText: promptToUse,
                    triggeredBy: myIdentity,
                }),
            });
        }
        catch {
            // handled gracefully via fallback message
        }
        finally {
            setBestieThinking(false);
        }
    };
    // Sync Local Video Stream when calling
    (0, react_1.useEffect)(() => {
        if (localVideoRef.current && coupleComm_1.coupleCommEngine.localStream) {
            localVideoRef.current.srcObject = coupleComm_1.coupleCommEngine.localStream;
        }
    }, [callState.status]);
    // Scroll to bottom when new messages arrive
    (0, react_1.useEffect)(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, partnerIsTyping]);
    // Handle typing debounce
    const typingTimeoutRef = (0, react_1.useRef)(null);
    const handleInputChange = (e) => {
        setInputText(e.target.value);
        if (!isTyping) {
            setIsTyping(true);
            coupleComm_1.coupleCommEngine.sendTyping(myIdentity, true);
        }
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => {
            setIsTyping(false);
            coupleComm_1.coupleCommEngine.sendTyping(myIdentity, false);
        }, 1500);
    };
    // Send Text Message
    const handleSendMessage = (e) => {
        e?.preventDefault();
        if (!inputText.trim())
            return;
        coupleComm_1.coupleCommEngine.sendMessage({
            sender: myIdentity,
            text: inputText.trim(),
        });
        setInputText('');
        setIsTyping(false);
        coupleComm_1.coupleCommEngine.sendTyping(myIdentity, false);
    };
    // Handle Image File Upload
    const handleImageUpload = (e) => {
        const file = e.target.files?.[0];
        if (!file)
            return;
        const reader = new FileReader();
        reader.onload = (event) => {
            const dataUrl = event.target?.result;
            if (dataUrl) {
                coupleComm_1.coupleCommEngine.sendMessage({
                    sender: myIdentity,
                    imageUrl: dataUrl,
                    text: inputText.trim() || undefined,
                });
                setInputText('');
            }
        };
        reader.readAsDataURL(file);
        e.target.value = '';
    };
    // Handle Voice Note Recording
    const startRecordingVoiceNote = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            audioChunksRef.current = [];
            const recorder = new MediaRecorder(stream);
            recorder.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    audioChunksRef.current.push(e.data);
                }
            };
            recorder.onstop = () => {
                stream.getTracks().forEach((t) => t.stop());
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                const reader = new FileReader();
                reader.onloadend = () => {
                    const audioBase64 = reader.result;
                    if (audioBase64) {
                        coupleComm_1.coupleCommEngine.sendMessage({
                            sender: myIdentity,
                            audioUrl: audioBase64,
                            audioDuration: recordingSeconds,
                        });
                    }
                };
                reader.readAsDataURL(audioBlob);
            };
            recorder.start();
            mediaRecorderRef.current = recorder;
            setIsRecordingAudio(true);
            setRecordingSeconds(0);
            clearInterval(recordTimerRef.current);
            recordTimerRef.current = setInterval(() => {
                setRecordingSeconds((prev) => prev + 1);
            }, 1000);
        }
        catch (err) {
            console.error('Cannot access microphone:', err);
            alert('Microphone access is needed to record voice notes.');
        }
    };
    const stopAndSendVoiceNote = () => {
        if (mediaRecorderRef.current && isRecordingAudio) {
            mediaRecorderRef.current.stop();
            setIsRecordingAudio(false);
            clearInterval(recordTimerRef.current);
        }
    };
    const cancelVoiceNote = () => {
        if (mediaRecorderRef.current && isRecordingAudio) {
            audioChunksRef.current = [];
            mediaRecorderRef.current.stop();
            setIsRecordingAudio(false);
            clearInterval(recordTimerRef.current);
            setRecordingSeconds(0);
        }
    };
    // Handle Audio Note Playback
    const handlePlayAudio = (id, url) => {
        if (playingAudioId === id) {
            audioPlayerRef.current?.pause();
            setPlayingAudioId(null);
            return;
        }
        if (audioPlayerRef.current) {
            audioPlayerRef.current.pause();
        }
        const audio = new Audio(url);
        audioPlayerRef.current = audio;
        setPlayingAudioId(id);
        audio.onended = () => {
            setPlayingAudioId(null);
        };
        audio.play().catch(() => setPlayingAudioId(null));
    };
    // Handle Reaction
    const handleReact = (messageId, emoji) => {
        coupleComm_1.coupleCommEngine.sendReaction(messageId, emoji);
        setMessages((prev) => prev.map((m) => {
            if (m.id === messageId) {
                const currentReactions = { ...(m.reactions || {}) };
                currentReactions[emoji] = (currentReactions[emoji] || 0) + 1;
                return { ...m, reactions: currentReactions };
            }
            return m;
        }));
    };
    // Format seconds to mm:ss
    const formatTime = (secs) => {
        const m = Math.floor(secs / 60);
        const s = secs % 60;
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };
    if (!isOpen)
        return null;
    return ((0, jsx_runtime_1.jsx)("div", { role: "dialog", "aria-modal": "true", "aria-label": "The Sanctuary Line", className: "fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/75 backdrop-blur-md", children: (0, jsx_runtime_1.jsxs)("div", { className: "dialog-enter relative w-full max-w-4xl h-[92vh] sm:h-[86vh] flex flex-col bg-[#F3EFE6] text-[#141413] border-2 border-[#141413] shadow-2xl overflow-hidden", children: [(0, jsx_runtime_1.jsxs)("div", { className: "px-4 sm:px-6 py-3.5 bg-[#141413] text-[#F3EFE6] flex items-center justify-between border-b border-white/15 shrink-0", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-3", children: [(0, jsx_runtime_1.jsx)("span", { className: "w-2.5 h-2.5 rounded-full bg-[#D9F044]" }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)("span", { className: "font-display font-bold text-base sm:text-lg tracking-tight", children: "THE SANCTUARY LINE" }), (0, jsx_runtime_1.jsx)("span", { className: "text-[9px] font-mono font-bold px-1.5 py-0.5 bg-[#D9F044] text-[#141413]", children: "DIRECT \u00B7 1-ON-1" })] }), (0, jsx_runtime_1.jsx)("div", { className: "text-[10px] font-mono text-white/60", children: "P2P ENCRYPTED // MR. & MRS. SLAPPY" })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2 sm:gap-3", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => coupleComm_1.coupleCommEngine.startCall(myIdentity, 'audio'), className: "p-2 sm:px-3 sm:py-1.5 rounded-full bg-white/10 hover:bg-[#D9F044] hover:text-[#141413] text-white pressable flex items-center gap-1.5 text-xs font-mono font-bold cursor-pointer", title: "Voice Call", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Phone, { size: 14 }), (0, jsx_runtime_1.jsx)("span", { className: "hidden sm:inline", children: "VOICE" })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => coupleComm_1.coupleCommEngine.startCall(myIdentity, 'video'), className: "p-2 sm:px-3 sm:py-1.5 rounded-full bg-[#D94C36] hover:bg-[#b83824] text-white pressable flex items-center gap-1.5 text-xs font-mono font-bold cursor-pointer shadow-md", title: "Video Call", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Video, { size: 14 }), (0, jsx_runtime_1.jsx)("span", { className: "hidden sm:inline", children: "VIDEO CALL" })] }), lockEnabled && isChatUnlocked && ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: handleLockChatNow, className: "p-2 sm:px-2.5 sm:py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white pressable flex items-center gap-1 text-[11px] font-mono font-bold cursor-pointer", title: "Lock Sanctuary Chat", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Lock, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { className: "hidden md:inline", children: "LOCK" })] })), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: onClose, className: "p-2 rounded-full hover:bg-white/20 text-white/80 hover:text-white transition-colors cursor-pointer", "aria-label": "Close", children: (0, jsx_runtime_1.jsx)(lucide_react_1.X, { size: 18 }) })] })] }), lockEnabled && !isChatUnlocked ? ((0, jsx_runtime_1.jsx)("div", { className: "flex-1 bg-[#F3EFE6] flex flex-col items-center justify-center p-6 text-center overflow-y-auto", children: (0, jsx_runtime_1.jsxs)("div", { className: "w-full max-w-sm border-2 border-[#141413] bg-[#FBF9F4] p-6 shadow-[6px_6px_0px_#141413] space-y-5", children: [(0, jsx_runtime_1.jsx)("div", { className: "w-12 h-12 mx-auto border border-[#141413] bg-[#141413] text-[#D9F044] flex items-center justify-center", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Lock, { size: 22 }) }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-1", children: [(0, jsx_runtime_1.jsx)("div", { className: "font-mono text-[10px] uppercase tracking-[0.2em] text-[#A84735] font-bold", children: "SANCTUARY PASSCODE LOCKED" }), (0, jsx_runtime_1.jsx)("h3", { className: "font-serif text-2xl font-bold text-[#141413]", children: "Enter Chat Lock Code" }), lockHint && ((0, jsx_runtime_1.jsx)("p", { className: "font-mono text-[11px] text-[#5E5A50]", children: lockHint }))] }), (0, jsx_runtime_1.jsxs)("form", { onSubmit: (e) => handleUnlockSubmit(e), className: "space-y-3", children: [(0, jsx_runtime_1.jsx)("input", { type: "password", inputMode: "numeric", autoFocus: true, value: lockPinInput, onChange: (e) => setLockPinInput(e.target.value), placeholder: "\u2022\u2022\u2022\u2022", className: "w-full text-center tracking-[0.45em] font-mono text-xl py-3 border border-[#141413] bg-white focus:outline-none" }), (0, jsx_runtime_1.jsx)("div", { className: "grid grid-cols-3 gap-2 pt-1", children: ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLR', '0', '⌫'].map((key) => ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => {
                                                if (key === 'CLR') {
                                                    setLockPinInput('');
                                                }
                                                else if (key === '⌫') {
                                                    setLockPinInput((prev) => prev.slice(0, -1));
                                                }
                                                else {
                                                    const next = `${lockPinInput}${key}`;
                                                    setLockPinInput(next);
                                                }
                                            }, className: "pressable py-2.5 border border-[#141413]/30 bg-[#EAE4D7] hover:bg-[#141413] hover:text-[#F3EFE6] font-mono text-sm font-bold flex items-center justify-center", children: key === '⌫' ? (0, jsx_runtime_1.jsx)(lucide_react_1.Delete, { size: 15 }) : key }, key))) }), lockError && ((0, jsx_runtime_1.jsx)("div", { className: "border border-[#B52D28] bg-[#B52D28]/10 px-3 py-1.5 font-mono text-xs text-[#B52D28]", children: lockError })), (0, jsx_runtime_1.jsxs)("button", { type: "submit", disabled: checkingLock || !lockPinInput.trim(), className: "pressable w-full py-3 bg-[#141413] text-[#D9F044] hover:bg-[#A84735] hover:text-white font-mono text-xs uppercase tracking-[0.18em] font-bold flex items-center justify-center gap-2 disabled:opacity-50", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Unlock, { size: 14 }), (0, jsx_runtime_1.jsx)("span", { children: checkingLock ? 'UNLOCKING...' : 'UNLOCK SANCTUARY' })] })] })] }) })) : ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsxs)("div", { className: "px-4 sm:px-6 py-2 bg-[#E5DECF] border-b border-[#141413]/20 flex items-center justify-between text-xs font-mono", children: [(0, jsx_runtime_1.jsx)("div", { className: "text-[11px] text-[#77766f]", children: "CHATTING AS:" }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => handleSwitchIdentity('Mr. Slappy'), className: `px-3 py-1 rounded-full text-xs font-bold pressable cursor-pointer flex items-center gap-1.5 ${myIdentity === 'Mr. Slappy'
                                                ? 'bg-[#141413] text-[#D9F044]'
                                                : 'bg-white/75 text-[#77766f] hover:bg-white'}`, children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Crown, { size: 11 }), (0, jsx_runtime_1.jsx)("span", { children: "Mr. Slappy" }), myIdentity === 'Mr. Slappy' && (0, jsx_runtime_1.jsx)(lucide_react_1.Check, { size: 11 })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => handleSwitchIdentity('Mrs. Slappy'), className: `px-3 py-1 rounded-full text-xs font-bold pressable cursor-pointer flex items-center gap-1.5 ${myIdentity === 'Mrs. Slappy'
                                                ? 'bg-[#8E3542] text-white'
                                                : 'bg-white/75 text-[#77766f] hover:bg-white'}`, children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Sparkles, { size: 11 }), (0, jsx_runtime_1.jsx)("span", { children: "Mrs. Slappy" }), myIdentity === 'Mrs. Slappy' && (0, jsx_runtime_1.jsx)(lucide_react_1.Check, { size: 11 })] })] })] }), callState.status !== 'idle' && ((0, jsx_runtime_1.jsxs)("div", { className: `absolute inset-0 z-30 flex flex-col bg-[#141413] text-white transition-[padding] duration-200 ${isCallFullscreen ? 'p-0' : 'p-3 sm:p-4'}`, children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between px-4 py-3 bg-black/60 backdrop-blur-md rounded-t-lg z-20", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)("span", { className: "w-2.5 h-2.5 rounded-full bg-[#D9F044] animate-pulse" }), (0, jsx_runtime_1.jsxs)("span", { className: "font-mono text-xs tracking-wider", children: [callState.status === 'incoming_ringing' && 'INCOMING CALL...', callState.status === 'outgoing_calling' && 'CALLING PARTNER...', callState.status === 'connected' && `IN CALL · ${formatTime(callState.durationSeconds)}`] })] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setIsCallFullscreen(!isCallFullscreen), className: "p-1.5 rounded hover:bg-white/10 text-white/70 transition-colors", children: isCallFullscreen ? (0, jsx_runtime_1.jsx)(lucide_react_1.Minimize2, { size: 16 }) : (0, jsx_runtime_1.jsx)(lucide_react_1.Maximize2, { size: 16 }) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "relative flex-1 bg-black flex items-center justify-center overflow-hidden", children: [(0, jsx_runtime_1.jsx)("video", { ref: remoteVideoRef, autoPlay: true, playsInline: true, className: `w-full h-full object-cover ${callState.type === 'video' ? '' : 'hidden'}` }), callState.type === 'audio' || callState.status !== 'connected' ? ((0, jsx_runtime_1.jsxs)("div", { className: "flex flex-col items-center justify-center p-6 text-center space-y-4", children: [(0, jsx_runtime_1.jsx)("div", { className: "w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-gradient-to-tr from-[#D94C36] to-[#D9F044] flex items-center justify-center text-4xl sm:text-5xl shadow-2xl animate-pulse", children: callState.partner === 'Mrs. Slappy' ? '💅' : '👑' }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-1", children: [(0, jsx_runtime_1.jsx)("h3", { className: "font-display text-2xl sm:text-3xl font-bold", children: callState.partner }), (0, jsx_runtime_1.jsx)("p", { className: "text-xs font-mono text-white/60", children: callState.status === 'incoming_ringing'
                                                                ? 'is calling you...'
                                                                : callState.status === 'outgoing_calling'
                                                                    ? 'Waiting for answer...'
                                                                    : 'Audio Call in progress' })] }), callState.status === 'incoming_ringing' && ((0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-6 pt-4", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => coupleComm_1.coupleCommEngine.acceptCall(), className: "px-6 py-3 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white font-mono font-bold text-xs flex items-center gap-2 shadow-xl animate-bounce", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Phone, { size: 16 }), (0, jsx_runtime_1.jsx)("span", { children: "ANSWER" })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => coupleComm_1.coupleCommEngine.endCall(true), className: "px-6 py-3 rounded-full bg-red-600 hover:bg-red-700 text-white font-mono font-bold text-xs flex items-center gap-2 shadow-xl", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.PhoneOff, { size: 16 }), (0, jsx_runtime_1.jsx)("span", { children: "DECLINE" })] })] }))] })) : null, callState.type === 'video' && ((0, jsx_runtime_1.jsxs)("div", { className: "absolute bottom-4 right-4 w-28 sm:w-40 aspect-[3/4] rounded-lg overflow-hidden border-2 border-white/40 shadow-2xl bg-neutral-900 z-10", children: [(0, jsx_runtime_1.jsx)("video", { ref: localVideoRef, autoPlay: true, muted: true, playsInline: true, className: "w-full h-full object-cover scale-x-[-1]" }), (0, jsx_runtime_1.jsx)("span", { className: "absolute bottom-1 left-1.5 text-[8px] font-mono px-1 py-0.5 bg-black/60 rounded text-white font-bold", children: "YOU" })] }))] }), (0, jsx_runtime_1.jsxs)("div", { className: "p-4 bg-black/80 backdrop-blur-md flex items-center justify-center gap-4 z-20", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => coupleComm_1.coupleCommEngine.toggleMute(), className: `p-3 rounded-full transition-colors cursor-pointer ${callState.isMuted ? 'bg-red-600 text-white' : 'bg-white/20 hover:bg-white/30 text-white'}`, title: callState.isMuted ? 'Unmute' : 'Mute', children: callState.isMuted ? (0, jsx_runtime_1.jsx)(lucide_react_1.MicOff, { size: 18 }) : (0, jsx_runtime_1.jsx)(lucide_react_1.Mic, { size: 18 }) }), callState.type === 'video' && ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => coupleComm_1.coupleCommEngine.toggleVideo(), className: `p-3 rounded-full transition-colors cursor-pointer ${callState.isVideoOff ? 'bg-red-600 text-white' : 'bg-white/20 hover:bg-white/30 text-white'}`, title: callState.isVideoOff ? 'Turn Camera On' : 'Turn Camera Off', children: callState.isVideoOff ? (0, jsx_runtime_1.jsx)(lucide_react_1.VideoOff, { size: 18 }) : (0, jsx_runtime_1.jsx)(lucide_react_1.Video, { size: 18 }) })), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => coupleComm_1.coupleCommEngine.endCall(true), className: "p-3 px-6 rounded-full bg-red-600 hover:bg-red-700 text-white font-mono font-bold text-xs flex items-center gap-2 shadow-xl cursor-pointer", title: "End Call", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.PhoneOff, { size: 18 }), (0, jsx_runtime_1.jsx)("span", { children: "END CALL" })] })] })] })), (0, jsx_runtime_1.jsxs)("div", { className: "flex-1 p-4 sm:p-6 overflow-y-auto space-y-4 font-sans bg-[#F0EBDD]/60", children: [messages.length === 0 && ((0, jsx_runtime_1.jsxs)("div", { className: "h-full flex flex-col items-center justify-center text-center p-6 text-[#77766f] space-y-2", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Heart, { size: 36, className: "text-[#D94C36] animate-pulse" }), (0, jsx_runtime_1.jsx)("div", { className: "font-display text-lg font-bold text-[#171714]", children: "The Sanctuary Line is Open" }), (0, jsx_runtime_1.jsx)("p", { className: "text-xs font-serif italic max-w-sm", children: "A private, uninterrupted space for love letters, midnight burgers, voice notes, and spontaneous video calls." })] })), messages.map((msg) => {
                                    const isMe = msg.sender === myIdentity;
                                    const isAI = msg.sender === 'Slappy Bestie' || Boolean(msg.meta?.isAI);
                                    const displayTime = (() => {
                                        const d = new Date(msg.timestamp);
                                        return Number.isNaN(d.getTime())
                                            ? msg.timestamp
                                            : d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                                    })();
                                    return ((0, jsx_runtime_1.jsxs)("div", { className: `flex flex-col ${isMe ? 'items-end' : 'items-start'} group`, children: [(0, jsx_runtime_1.jsxs)("div", { className: "text-[10px] font-mono text-[#77766f] mb-1 px-1 flex items-center gap-2 flex-wrap", children: [(0, jsx_runtime_1.jsx)("span", { className: `font-bold ${isAI ? 'text-[#A84735]' : 'text-[#171714]'}`, children: msg.sender }), isAI && ((0, jsx_runtime_1.jsxs)("span", { className: "px-1.5 py-0.2 bg-[#D9F044] text-[#141413] border border-[#141413] text-[9px] font-bold uppercase tracking-wider", children: ["CLOSE FRIEND ", msg.meta?.provider ? `· ${msg.meta.provider.toUpperCase()}` : ''] })), (0, jsx_runtime_1.jsx)("span", { children: "\u00B7" }), (0, jsx_runtime_1.jsx)("span", { children: displayTime })] }), (0, jsx_runtime_1.jsxs)("div", { className: `max-w-[88%] sm:max-w-md p-3.5 sm:p-4 border space-y-2 ${isAI
                                                    ? 'bg-[#FAF6DC] text-[#141413] border-[#141413] shadow-[3px_3px_0px_#141413]'
                                                    : isMe
                                                        ? 'bg-[#141413] text-[#F3EFE6] border-[#141413]'
                                                        : 'bg-white text-[#141413] border-[#141413]/30'}`, children: [msg.imageUrl && ((0, jsx_runtime_1.jsx)("div", { onClick: () => setActiveImageZoom(msg.imageUrl), className: "overflow-hidden cursor-zoom-in max-h-64 sm:max-h-80 bg-black/10", children: (0, jsx_runtime_1.jsx)("img", { src: msg.imageUrl, alt: "Shared memory", className: "w-full h-full object-cover transition-transform duration-200 hover:scale-105" }) })), msg.audioUrl && ((0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-3 p-2 bg-black/10 text-xs", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => handlePlayAudio(msg.id, msg.audioUrl), className: `p-2.5 rounded-full pressable cursor-pointer ${playingAudioId === msg.id
                                                                    ? 'bg-[#D9F044] text-[#141413]'
                                                                    : isMe
                                                                        ? 'bg-white/20 text-white hover:bg-white/30'
                                                                        : 'bg-[#141413] text-white hover:bg-[#393832]'}`, children: playingAudioId === msg.id ? (0, jsx_runtime_1.jsx)(lucide_react_1.Pause, { size: 14 }) : (0, jsx_runtime_1.jsx)(lucide_react_1.Play, { size: 14, className: "ml-0.5" }) }), (0, jsx_runtime_1.jsxs)("div", { className: "flex-1 space-y-1", children: [(0, jsx_runtime_1.jsx)("div", { className: "flex items-center gap-1 h-3", children: [...Array(16)].map((_, idx) => ((0, jsx_runtime_1.jsx)("div", { className: `flex-1 rounded-full transition-[height,background-color] duration-200 ${playingAudioId === msg.id ? 'bg-[#D9F044] animate-pulse' : 'bg-current opacity-30 h-1.5'}`, style: {
                                                                                height: playingAudioId === msg.id ? `${Math.max(20, (idx * 23) % 100)}%` : '6px',
                                                                            } }, idx))) }), (0, jsx_runtime_1.jsxs)("div", { className: "flex justify-between text-[10px] font-mono opacity-60", children: [(0, jsx_runtime_1.jsx)("span", { children: "VOICE NOTE" }), (0, jsx_runtime_1.jsx)("span", { children: msg.audioDuration ? `${msg.audioDuration}s` : 'Audio' })] })] })] })), msg.text && ((0, jsx_runtime_1.jsx)("p", { className: "text-sm leading-relaxed whitespace-pre-wrap font-sans", children: msg.text })), msg.meta?.actionsApplied && msg.meta.actionsApplied.length > 0 && ((0, jsx_runtime_1.jsx)("div", { className: "pt-2 mt-2 border-t border-dashed border-[#141413]/25 flex flex-wrap gap-1.5", children: msg.meta.actionsApplied.map((act, idx) => {
                                                            const targetSection = act.type === 'custom_section' && act.sectionId
                                                                ? act.sectionId
                                                                : act.type === 'gazette_article' || act.type === 'quote'
                                                                    ? 'gazette'
                                                                    : 'archive';
                                                            return ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => {
                                                                    onNavigateSection?.(targetSection);
                                                                    onClose();
                                                                }, className: "pressable inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-1 bg-[#141413] text-[#D9F044] hover:bg-[#A84735] hover:text-white", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Sparkles, { size: 10 }), (0, jsx_runtime_1.jsx)("span", { children: act.label }), (0, jsx_runtime_1.jsx)(lucide_react_1.ExternalLink, { size: 9 })] }, idx));
                                                        }) }))] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-1.5 mt-1 px-1", children: [msg.reactions &&
                                                        Object.entries(msg.reactions).map(([emoji, count]) => ((0, jsx_runtime_1.jsxs)("span", { onClick: () => handleReact(msg.id, emoji), className: "text-[11px] px-1.5 py-0.5 rounded-full bg-white border border-[#BEB4A4]/60 cursor-pointer shadow-xs hover:scale-110 transition-transform", children: [emoji, " ", count > 1 ? count : ''] }, emoji))), (0, jsx_runtime_1.jsx)("div", { className: "opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1", children: ['❤️', '💋', '😂', '🔥'].map((emoji) => ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => handleReact(msg.id, emoji), className: "text-xs hover:scale-125 transition-transform cursor-pointer p-0.5", children: emoji }, emoji))) })] })] }, msg.id));
                                }), (partnerIsTyping || bestieThinking) && ((0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2 text-xs font-mono text-[#77766f] italic pl-2", children: [(0, jsx_runtime_1.jsx)("span", { className: "w-2 h-2 rounded-full bg-[#D94C36] animate-ping" }), (0, jsx_runtime_1.jsx)("span", { children: bestieThinking
                                                ? 'Slappy Bestie is reading your whole archive & replying...'
                                                : `${partnerIdentity} is typing...` })] })), (0, jsx_runtime_1.jsx)("div", { ref: messagesEndRef })] }), (0, jsx_runtime_1.jsx)("div", { className: "p-3 sm:p-4 bg-white border-t border-[#BEB4A4]/60 shrink-0", children: isRecordingAudio ? ((0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between p-3 rounded-xl bg-[#171714] text-white", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-3", children: [(0, jsx_runtime_1.jsx)("span", { className: "w-3 h-3 rounded-full bg-red-500 animate-ping" }), (0, jsx_runtime_1.jsxs)("span", { className: "font-mono text-xs font-bold text-red-400", children: ["RECORDING VOICE NOTE \u00B7 ", formatTime(recordingSeconds)] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: cancelVoiceNote, className: "px-3 py-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-xs font-mono font-bold cursor-pointer transition-colors", children: "CANCEL" }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: stopAndSendVoiceNote, className: "px-4 py-1.5 rounded-lg bg-[#D9F044] hover:bg-white text-[#171714] text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer transition-colors shadow", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Send, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: "SEND NOTE" })] })] })] })) : ((0, jsx_runtime_1.jsxs)("form", { onSubmit: handleSendMessage, className: "flex items-end gap-2 sm:gap-3", children: [(0, jsx_runtime_1.jsx)("input", { ref: fileInputRef, type: "file", accept: "image/*", onChange: handleImageUpload, className: "hidden" }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => fileInputRef.current?.click(), className: "p-2.5 rounded-full hover:bg-[#F0EBDD] text-[#77766f] hover:text-[#171714] transition-colors cursor-pointer shrink-0", title: "Send a Photo", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Image, { size: 20 }) }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: startRecordingVoiceNote, className: "p-2.5 rounded-full hover:bg-[#F0EBDD] text-[#77766f] hover:text-[#D94C36] transition-colors cursor-pointer shrink-0", title: "Record Voice Note", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Mic, { size: 20 }) }), (0, jsx_runtime_1.jsx)("div", { className: "flex-1 relative", children: (0, jsx_runtime_1.jsx)("textarea", { value: inputText, onChange: handleInputChange, onKeyDown: (e) => {
                                                if (e.key === 'Enter' && !e.shiftKey) {
                                                    e.preventDefault();
                                                    handleSendMessage();
                                                }
                                            }, placeholder: `Message ${partnerIdentity} (tag @bestie to loop in your AI confidant)...`, rows: 1, className: "w-full resize-none py-2.5 px-3.5 bg-[#F0EBDD]/50 border border-[#BEB4A4] focus:border-[#171714] rounded-xl text-sm focus:outline-none transition-colors" }) }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: handleInviteBestie, disabled: bestieThinking, className: "px-3 py-2.5 rounded-full bg-[#EAE4D7] hover:bg-[#D9F044] text-[#141413] border border-[#141413]/30 pressable shrink-0 cursor-pointer flex items-center gap-1.5 text-[11px] font-mono font-bold disabled:opacity-50", title: "Have Slappy Bestie reply & update archive/news/sections", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Bot, { size: 15 }), (0, jsx_runtime_1.jsx)("span", { className: "hidden sm:inline", children: bestieThinking ? 'THINKING' : 'BESTIE' })] }), (0, jsx_runtime_1.jsx)("button", { type: "submit", disabled: !inputText.trim(), className: `p-2.5 rounded-full pressable shrink-0 cursor-pointer ${inputText.trim()
                                            ? 'bg-[#141413] text-[#D9F044] hover:bg-[#D9F044] hover:text-[#141413] shadow'
                                            : 'bg-[#BEB4A4]/40 text-[#77766f] cursor-not-allowed'}`, title: "Send Message", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Send, { size: 18 }) })] })) })] })), activeImageZoom && ((0, jsx_runtime_1.jsxs)("div", { onClick: () => setActiveImageZoom(null), className: "fixed inset-0 z-50 bg-black/90 backdrop-blur-lg flex items-center justify-center p-4 cursor-zoom-out", children: [(0, jsx_runtime_1.jsx)("img", { src: activeImageZoom, alt: "Zoomed", className: "max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl" }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setActiveImageZoom(null), className: "absolute top-6 right-6 p-2 rounded-full bg-white/20 text-white hover:bg-white/40 transition-colors", children: (0, jsx_runtime_1.jsx)(lucide_react_1.X, { size: 20 }) })] }))] }) }));
};
exports.CoupleCommModal = CoupleCommModal;
