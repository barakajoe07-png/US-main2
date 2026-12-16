import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  X,
  Phone,
  Video,
  Mic,
  MicOff,
  VideoOff,
  PhoneOff,
  Send,
  Image as ImageIcon,
  Smile,
  Play,
  Pause,
  Maximize2,
  Minimize2,
  Heart,
  Flame,
  Volume2,
  Radio,
  Check,
  Crown,
  Sparkles,
  Lock,
  Unlock,
  Bot,
  ExternalLink,
  Delete,
} from 'lucide-react';
import {
  coupleCommEngine,
  CoupleChatMessage,
  CallState,
} from '../../utils/coupleComm';
import { useUserIdentity } from '../../context/UserIdentityContext';

export interface CoupleCommModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCallerRole?: 'Mr. Slappy' | 'Mrs. Slappy';
  onNavigateSection?: (section: string) => void;
}

export const CoupleCommModal: React.FC<CoupleCommModalProps> = ({
  isOpen,
  onClose,
  onNavigateSection,
}) => {
  const { identity: myIdentity, partner: partnerIdentity, switchIdentity: handleSwitchIdentity } = useUserIdentity();

  const [messages, setMessages] = useState<CoupleChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [partnerIsTyping, setPartnerIsTyping] = useState(false);
  const [activeImageZoom, setActiveImageZoom] = useState<string | null>(null);
  const [bestieThinking, setBestieThinking] = useState(false);

  // Chat Lock State
  const [lockEnabled, setLockEnabled] = useState(false);
  const [isChatUnlocked, setIsChatUnlocked] = useState(true);
  const [lockHint, setLockHint] = useState('');
  const [lockPinInput, setLockPinInput] = useState('');
  const [lockError, setLockError] = useState<string | null>(null);
  const [checkingLock, setCheckingLock] = useState(false);

  const unlockedSessionRef = useRef(false);

  // Check chat lock whenever modal opens
  useEffect(() => {
    if (!isOpen) return;
    fetch('/api/chat-lock/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        setLockEnabled(Boolean(data.enabled));
        setLockHint(data.hint || '');
        if (data.enabled && !unlockedSessionRef.current) {
          setIsChatUnlocked(false);
        } else {
          setIsChatUnlocked(true);
        }
      })
      .catch(() => {});
  }, [isOpen]);

  const handleUnlockSubmit = async (e?: React.FormEvent, codeOverride?: string) => {
    e?.preventDefault();
    const codeToCheck = (codeOverride ?? lockPinInput).trim();
    if (!codeToCheck) return;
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
      } else {
        setLockError(data.error || 'Incorrect code.');
        setLockPinInput('');
      }
    } catch {
      setLockError('Could not verify code right now.');
    } finally {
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
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<any>(null);

  // Call State
  const [callState, setCallState] = useState<CallState>(coupleCommEngine.callState);
  const [isCallFullscreen, setIsCallFullscreen] = useState(false);

  // Video Element Refs
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Audio Note Playback State
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  // Subscribe to Engine events
  useEffect(() => {
    const unsubMsg = coupleCommEngine.onMessage((msg) => {
      setMessages((prev) => {
        if (prev.some((m) => m.id === msg.id)) {
          return prev.map((m) => (m.id === msg.id ? msg : m));
        }
        return [...prev, msg];
      });
    });

    const unsubHistory = coupleCommEngine.onHistory((history) => {
      setMessages(history);
    });

    const unsubReaction = coupleCommEngine.onReaction(({ messageId, reactions }) => {
      if (!reactions) return;
      setMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, reactions } : m)));
    });

    const unsubLock = coupleCommEngine.onChatLockUpdate(({ enabled, hint }) => {
      setLockEnabled(enabled);
      setLockHint(hint);
      if (!enabled) {
        setIsChatUnlocked(true);
      }
    });

    const unsubTyping = coupleCommEngine.onTyping((data) => {
      if (data.sender !== myIdentity) {
        setPartnerIsTyping(data.isTyping);
      }
    });

    const unsubCall = coupleCommEngine.onCallState((state) => {
      setCallState(state);
    });

    const unsubStream = coupleCommEngine.onRemoteStream((stream) => {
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
  useEffect(() => {
    if (!isOpen) return;
    fetch('/api/couple-messages')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.messages)) {
          setMessages(data.messages);
        }
      })
      .catch(() => {});
  }, [isOpen]);

  const handleInviteBestie = async () => {
    if (bestieThinking) return;
    const text = inputText.trim();
    if (text) {
      coupleCommEngine.sendMessage({ sender: myIdentity, text });
      setInputText('');
      if (isTyping) {
        setIsTyping(false);
        coupleCommEngine.sendTyping(myIdentity, false);
      }
    }
    const promptToUse =
      text ||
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
    } catch {
      // handled gracefully via fallback message
    } finally {
      setBestieThinking(false);
    }
  };

  // Sync Local Video Stream when calling
  useEffect(() => {
    if (localVideoRef.current && coupleCommEngine.localStream) {
      localVideoRef.current.srcObject = coupleCommEngine.localStream;
    }
  }, [callState.status]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, partnerIsTyping]);

  // Handle typing debounce
  const typingTimeoutRef = useRef<any>(null);
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputText(e.target.value);
    if (!isTyping) {
      setIsTyping(true);
      coupleCommEngine.sendTyping(myIdentity, true);
    }
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      coupleCommEngine.sendTyping(myIdentity, false);
    }, 1500);
  };

  // Send Text Message
  const handleSendMessage = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputText.trim()) return;

    coupleCommEngine.sendMessage({
      sender: myIdentity,
      text: inputText.trim(),
    });

    setInputText('');
    setIsTyping(false);
    coupleCommEngine.sendTyping(myIdentity, false);
  };

  // Handle Image File Upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        coupleCommEngine.sendMessage({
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
          const audioBase64 = reader.result as string;
          if (audioBase64) {
            coupleCommEngine.sendMessage({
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
    } catch (err) {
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
  const handlePlayAudio = (id: string, url: string) => {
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
  const handleReact = (messageId: string, emoji: string) => {
    coupleCommEngine.sendReaction(messageId, emoji);
    setMessages((prev) =>
      prev.map((m) => {
        if (m.id === messageId) {
          const currentReactions = { ...(m.reactions || {}) };
          currentReactions[emoji] = (currentReactions[emoji] || 0) + 1;
          return { ...m, reactions: currentReactions };
        }
        return m;
      })
    );
  };

  // Format seconds to mm:ss
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="The Sanctuary Line"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/75 backdrop-blur-md"
    >
      <div className="dialog-enter relative w-full max-w-4xl h-[92vh] sm:h-[86vh] flex flex-col bg-[#F3EFE6] text-[#141413] border-2 border-[#141413] shadow-2xl overflow-hidden">

        {/* ═══════════════════════════════════════════════════════════════════
            HEADER: DIRECT SANCTUARY LINE + CALL TRIGGERS
            ═══════════════════════════════════════════════════════════════════ */}
        <div className="px-4 sm:px-6 py-3.5 bg-[#141413] text-[#F3EFE6] flex items-center justify-between border-b border-white/15 shrink-0">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-[#D9F044]" />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-base sm:text-lg tracking-tight">
                  THE SANCTUARY LINE
                </span>
                <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 bg-[#D9F044] text-[#141413]">
                  DIRECT · 1-ON-1
                </span>
              </div>
              <div className="text-[10px] font-mono text-white/60">
                P2P ENCRYPTED // MR. &amp; MRS. SLAPPY
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Call Buttons */}
            <button
              type="button"
              onClick={() => coupleCommEngine.startCall(myIdentity, 'audio')}
              className="p-2 sm:px-3 sm:py-1.5 rounded-full bg-white/10 hover:bg-[#D9F044] hover:text-[#141413] text-white pressable flex items-center gap-1.5 text-xs font-mono font-bold cursor-pointer"
              title="Voice Call"
            >
              <Phone size={14} />
              <span className="hidden sm:inline">VOICE</span>
            </button>

            <button
              type="button"
              onClick={() => coupleCommEngine.startCall(myIdentity, 'video')}
              className="p-2 sm:px-3 sm:py-1.5 rounded-full bg-[#D94C36] hover:bg-[#b83824] text-white pressable flex items-center gap-1.5 text-xs font-mono font-bold cursor-pointer shadow-md"
              title="Video Call"
            >
              <Video size={14} />
              <span className="hidden sm:inline">VIDEO CALL</span>
            </button>

            {/* Lock Chat Button */}
            {lockEnabled && isChatUnlocked && (
              <button
                type="button"
                onClick={handleLockChatNow}
                className="p-2 sm:px-2.5 sm:py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white pressable flex items-center gap-1 text-[11px] font-mono font-bold cursor-pointer"
                title="Lock Sanctuary Chat"
              >
                <Lock size={13} />
                <span className="hidden md:inline">LOCK</span>
              </button>
            )}

            {/* Close Modal */}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full hover:bg-white/20 text-white/80 hover:text-white transition-colors cursor-pointer"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════════════════
            CHAT LOCK CODE PASSCODE SCREEN
            ═══════════════════════════════════════════════════════════════════ */}
        {lockEnabled && !isChatUnlocked ? (
          <div className="flex-1 bg-[#F3EFE6] flex flex-col items-center justify-center p-6 text-center overflow-y-auto">
            <div className="w-full max-w-sm border-2 border-[#141413] bg-[#FBF9F4] p-6 shadow-[6px_6px_0px_#141413] space-y-5">
              <div className="w-12 h-12 mx-auto border border-[#141413] bg-[#141413] text-[#D9F044] flex items-center justify-center">
                <Lock size={22} />
              </div>

              <div className="space-y-1">
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#A84735] font-bold">
                  SANCTUARY PASSCODE LOCKED
                </div>
                <h3 className="font-serif text-2xl font-bold text-[#141413]">
                  Enter Chat Lock Code
                </h3>
                {lockHint && (
                  <p className="font-mono text-[11px] text-[#5E5A50]">
                    {lockHint}
                  </p>
                )}
              </div>

              <form onSubmit={(e) => handleUnlockSubmit(e)} className="space-y-3">
                <input
                  type="password"
                  inputMode="numeric"
                  autoFocus
                  value={lockPinInput}
                  onChange={(e) => setLockPinInput(e.target.value)}
                  placeholder="••••"
                  className="w-full text-center tracking-[0.45em] font-mono text-xl py-3 border border-[#141413] bg-white focus:outline-none"
                />

                {/* Touch Digit Keypad */}
                <div className="grid grid-cols-3 gap-2 pt-1">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLR', '0', '⌫'].map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        if (key === 'CLR') {
                          setLockPinInput('');
                        } else if (key === '⌫') {
                          setLockPinInput((prev) => prev.slice(0, -1));
                        } else {
                          const next = `${lockPinInput}${key}`;
                          setLockPinInput(next);
                        }
                      }}
                      className="pressable py-2.5 border border-[#141413]/30 bg-[#EAE4D7] hover:bg-[#141413] hover:text-[#F3EFE6] font-mono text-sm font-bold flex items-center justify-center"
                    >
                      {key === '⌫' ? <Delete size={15} /> : key}
                    </button>
                  ))}
                </div>

                {lockError && (
                  <div className="border border-[#B52D28] bg-[#B52D28]/10 px-3 py-1.5 font-mono text-xs text-[#B52D28]">
                    {lockError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={checkingLock || !lockPinInput.trim()}
                  className="pressable w-full py-3 bg-[#141413] text-[#D9F044] hover:bg-[#A84735] hover:text-white font-mono text-xs uppercase tracking-[0.18em] font-bold flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Unlock size={14} />
                  <span>{checkingLock ? 'UNLOCKING...' : 'UNLOCK SANCTUARY'}</span>
                </button>
              </form>
            </div>
          </div>
        ) : (
          <>

        {/* ═══════════════════════════════════════════════════════════════════
            IDENTITY SWITCHER BAR
            ═══════════════════════════════════════════════════════════════════ */}
        <div className="px-4 sm:px-6 py-2 bg-[#E5DECF] border-b border-[#141413]/20 flex items-center justify-between text-xs font-mono">
          <div className="text-[11px] text-[#77766f]">
            CHATTING AS:
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleSwitchIdentity('Mr. Slappy')}
              className={`px-3 py-1 rounded-full text-xs font-bold pressable cursor-pointer flex items-center gap-1.5 ${myIdentity === 'Mr. Slappy'
                  ? 'bg-[#141413] text-[#D9F044]'
                  : 'bg-white/75 text-[#77766f] hover:bg-white'
                }`}
            >
              <Crown size={11} />
              <span>Mr. Slappy</span>
              {myIdentity === 'Mr. Slappy' && <Check size={11} />}
            </button>

            <button
              type="button"
              onClick={() => handleSwitchIdentity('Mrs. Slappy')}
              className={`px-3 py-1 rounded-full text-xs font-bold pressable cursor-pointer flex items-center gap-1.5 ${myIdentity === 'Mrs. Slappy'
                  ? 'bg-[#8E3542] text-white'
                  : 'bg-white/75 text-[#77766f] hover:bg-white'
                }`}
            >
              <Sparkles size={11} />
              <span>Mrs. Slappy</span>
              {myIdentity === 'Mrs. Slappy' && <Check size={11} />}
            </button>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════════════════
            ACTIVE CALL / RINGING OVERLAY
            ═══════════════════════════════════════════════════════════════════ */}
        {callState.status !== 'idle' && (
          <div
            className={`absolute inset-0 z-30 flex flex-col bg-[#141413] text-white transition-[padding] duration-200 ${isCallFullscreen ? 'p-0' : 'p-3 sm:p-4'
              }`}
          >
            {/* Top Call Info Bar */}
            <div className="flex items-center justify-between px-4 py-3 bg-black/60 backdrop-blur-md rounded-t-lg z-20">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#D9F044] animate-pulse" />
                <span className="font-mono text-xs tracking-wider">
                  {callState.status === 'incoming_ringing' && 'INCOMING CALL...'}
                  {callState.status === 'outgoing_calling' && 'CALLING PARTNER...'}
                  {callState.status === 'connected' && `IN CALL · ${formatTime(callState.durationSeconds)}`}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setIsCallFullscreen(!isCallFullscreen)}
                className="p-1.5 rounded hover:bg-white/10 text-white/70 transition-colors"
              >
                {isCallFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              </button>
            </div>

            {/* Video Canvas Area */}
            <div className="relative flex-1 bg-black flex items-center justify-center overflow-hidden">
              {/* Remote Video Stream */}
              <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                className={`w-full h-full object-cover ${callState.type === 'video' ? '' : 'hidden'}`}
              />

              {/* Audio-only or Incoming avatar screen */}
              {callState.type === 'audio' || callState.status !== 'connected' ? (
                <div className="flex flex-col items-center justify-center p-6 text-center space-y-4">
                  <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-gradient-to-tr from-[#D94C36] to-[#D9F044] flex items-center justify-center text-4xl sm:text-5xl shadow-2xl animate-pulse">
                    {callState.partner === 'Mrs. Slappy' ? '💅' : '👑'}
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-display text-2xl sm:text-3xl font-bold">
                      {callState.partner}
                    </h3>
                    <p className="text-xs font-mono text-white/60">
                      {callState.status === 'incoming_ringing'
                        ? 'is calling you...'
                        : callState.status === 'outgoing_calling'
                          ? 'Waiting for answer...'
                          : 'Audio Call in progress'}
                    </p>
                  </div>

                  {/* Accept or Decline buttons for incoming call */}
                  {callState.status === 'incoming_ringing' && (
                    <div className="flex items-center gap-6 pt-4">
                      <button
                        type="button"
                        onClick={() => coupleCommEngine.acceptCall()}
                        className="px-6 py-3 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white font-mono font-bold text-xs flex items-center gap-2 shadow-xl animate-bounce"
                      >
                        <Phone size={16} />
                        <span>ANSWER</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => coupleCommEngine.endCall(true)}
                        className="px-6 py-3 rounded-full bg-red-600 hover:bg-red-700 text-white font-mono font-bold text-xs flex items-center gap-2 shadow-xl"
                      >
                        <PhoneOff size={16} />
                        <span>DECLINE</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : null}

              {/* Local Video Picture-in-Picture Mirror */}
              {callState.type === 'video' && (
                <div className="absolute bottom-4 right-4 w-28 sm:w-40 aspect-[3/4] rounded-lg overflow-hidden border-2 border-white/40 shadow-2xl bg-neutral-900 z-10">
                  <video
                    ref={localVideoRef}
                    autoPlay
                    muted
                    playsInline
                    className="w-full h-full object-cover scale-x-[-1]"
                  />
                  <span className="absolute bottom-1 left-1.5 text-[8px] font-mono px-1 py-0.5 bg-black/60 rounded text-white font-bold">
                    YOU
                  </span>
                </div>
              )}
            </div>

            {/* Bottom Call Controls Dock */}
            <div className="p-4 bg-black/80 backdrop-blur-md flex items-center justify-center gap-4 z-20">
              <button
                type="button"
                onClick={() => coupleCommEngine.toggleMute()}
                className={`p-3 rounded-full transition-colors cursor-pointer ${callState.isMuted ? 'bg-red-600 text-white' : 'bg-white/20 hover:bg-white/30 text-white'
                  }`}
                title={callState.isMuted ? 'Unmute' : 'Mute'}
              >
                {callState.isMuted ? <MicOff size={18} /> : <Mic size={18} />}
              </button>

              {callState.type === 'video' && (
                <button
                  type="button"
                  onClick={() => coupleCommEngine.toggleVideo()}
                  className={`p-3 rounded-full transition-colors cursor-pointer ${callState.isVideoOff ? 'bg-red-600 text-white' : 'bg-white/20 hover:bg-white/30 text-white'
                    }`}
                  title={callState.isVideoOff ? 'Turn Camera On' : 'Turn Camera Off'}
                >
                  {callState.isVideoOff ? <VideoOff size={18} /> : <Video size={18} />}
                </button>
              )}

              <button
                type="button"
                onClick={() => coupleCommEngine.endCall(true)}
                className="p-3 px-6 rounded-full bg-red-600 hover:bg-red-700 text-white font-mono font-bold text-xs flex items-center gap-2 shadow-xl cursor-pointer"
                title="End Call"
              >
                <PhoneOff size={18} />
                <span>END CALL</span>
              </button>
            </div>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════════════
            MESSAGES FEED
            ═══════════════════════════════════════════════════════════════════ */}
        <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4 font-sans bg-[#F0EBDD]/60">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-[#77766f] space-y-2">
              <Heart size={36} className="text-[#D94C36] animate-pulse" />
              <div className="font-display text-lg font-bold text-[#171714]">
                The Sanctuary Line is Open
              </div>
              <p className="text-xs font-serif italic max-w-sm">
                A private, uninterrupted space for love letters, midnight burgers, voice notes, and spontaneous video calls.
              </p>
            </div>
          )}

          {messages.map((msg) => {
            const isMe = msg.sender === myIdentity;
            const isAI = msg.sender === 'Slappy Bestie' || Boolean(msg.meta?.isAI);
            const displayTime = (() => {
              const d = new Date(msg.timestamp);
              return Number.isNaN(d.getTime())
                ? msg.timestamp
                : d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            })();
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} group`}
              >
                {/* Sender badge & timestamp */}
                <div className="text-[10px] font-mono text-[#77766f] mb-1 px-1 flex items-center gap-2 flex-wrap">
                  <span className={`font-bold ${isAI ? 'text-[#A84735]' : 'text-[#171714]'}`}>
                    {msg.sender}
                  </span>
                  {isAI && (
                    <span className="px-1.5 py-0.2 bg-[#D9F044] text-[#141413] border border-[#141413] text-[9px] font-bold uppercase tracking-wider">
                      CLOSE FRIEND {msg.meta?.provider ? `· ${msg.meta.provider.toUpperCase()}` : ''}
                    </span>
                  )}
                  <span>·</span>
                  <span>{displayTime}</span>
                </div>

                {/* Message Bubble Container */}
                <div
                  className={`max-w-[88%] sm:max-w-md p-3.5 sm:p-4 border space-y-2 ${
                    isAI
                      ? 'bg-[#FAF6DC] text-[#141413] border-[#141413] shadow-[3px_3px_0px_#141413]'
                      : isMe
                      ? 'bg-[#141413] text-[#F3EFE6] border-[#141413]'
                      : 'bg-white text-[#141413] border-[#141413]/30'
                  }`}
                >
                  {/* Attached Image */}
                  {msg.imageUrl && (
                    <div
                      onClick={() => setActiveImageZoom(msg.imageUrl!)}
                      className="overflow-hidden cursor-zoom-in max-h-64 sm:max-h-80 bg-black/10"
                    >
                      <img
                        src={msg.imageUrl}
                        alt="Shared memory"
                        className="w-full h-full object-cover transition-transform duration-200 hover:scale-105"
                      />
                    </div>
                  )}

                  {/* Attached Voice Note Player */}
                  {msg.audioUrl && (
                    <div className="flex items-center gap-3 p-2 bg-black/10 text-xs">
                      <button
                        type="button"
                        onClick={() => handlePlayAudio(msg.id, msg.audioUrl!)}
                        className={`p-2.5 rounded-full pressable cursor-pointer ${playingAudioId === msg.id
                            ? 'bg-[#D9F044] text-[#141413]'
                            : isMe
                              ? 'bg-white/20 text-white hover:bg-white/30'
                              : 'bg-[#141413] text-white hover:bg-[#393832]'
                          }`}
                      >
                        {playingAudioId === msg.id ? <Pause size={14} /> : <Play size={14} className="ml-0.5" />}
                      </button>

                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-1 h-3">
                          {[...Array(16)].map((_, idx) => (
                            <div
                              key={idx}
                              className={`flex-1 rounded-full transition-[height,background-color] duration-200 ${playingAudioId === msg.id ? 'bg-[#D9F044] animate-pulse' : 'bg-current opacity-30 h-1.5'
                                }`}
                              style={{
                                height: playingAudioId === msg.id ? `${Math.max(20, (idx * 23) % 100)}%` : '6px',
                              }}
                            />
                          ))}
                        </div>
                        <div className="flex justify-between text-[10px] font-mono opacity-60">
                          <span>VOICE NOTE</span>
                          <span>{msg.audioDuration ? `${msg.audioDuration}s` : 'Audio'}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Text Content */}
                  {msg.text && (
                    <p className="text-sm leading-relaxed whitespace-pre-wrap font-sans">
                      {msg.text}
                    </p>
                  )}

                  {/* AI Friend Applied Actions Badges */}
                  {msg.meta?.actionsApplied && msg.meta.actionsApplied.length > 0 && (
                    <div className="pt-2 mt-2 border-t border-dashed border-[#141413]/25 flex flex-wrap gap-1.5">
                      {msg.meta.actionsApplied.map((act, idx) => {
                        const targetSection =
                          act.type === 'custom_section' && act.sectionId
                            ? act.sectionId
                            : act.type === 'gazette_article' || act.type === 'quote'
                            ? 'gazette'
                            : 'archive';
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              onNavigateSection?.(targetSection);
                              onClose();
                            }}
                            className="pressable inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-1 bg-[#141413] text-[#D9F044] hover:bg-[#A84735] hover:text-white"
                          >
                            <Sparkles size={10} />
                            <span>{act.label}</span>
                            <ExternalLink size={9} />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Quick Reaction Bar & Existing Reactions */}
                <div className="flex items-center gap-1.5 mt-1 px-1">
                  {msg.reactions &&
                    Object.entries(msg.reactions).map(([emoji, count]) => (
                      <span
                        key={emoji}
                        onClick={() => handleReact(msg.id, emoji)}
                        className="text-[11px] px-1.5 py-0.5 rounded-full bg-white border border-[#BEB4A4]/60 cursor-pointer shadow-xs hover:scale-110 transition-transform"
                      >
                        {emoji} {count > 1 ? count : ''}
                      </span>
                    ))}

                  <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                    {['❤️', '💋', '😂', '🔥'].map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => handleReact(msg.id, emoji)}
                        className="text-xs hover:scale-125 transition-transform cursor-pointer p-0.5"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Partner / Bestie typing animation */}
          {(partnerIsTyping || bestieThinking) && (
            <div className="flex items-center gap-2 text-xs font-mono text-[#77766f] italic pl-2">
              <span className="w-2 h-2 rounded-full bg-[#D94C36] animate-ping" />
              <span>
                {bestieThinking
                  ? 'Slappy Bestie is reading your whole archive & replying...'
                  : `${partnerIdentity} is typing...`}
              </span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* ═══════════════════════════════════════════════════════════════════
            INPUT DOCK: TEXT, IMAGES & VOICE RECORDER
            ═══════════════════════════════════════════════════════════════════ */}
        <div className="p-3 sm:p-4 bg-white border-t border-[#BEB4A4]/60 shrink-0">
          {/* Recording Mode Bar */}
          {isRecordingAudio ? (
            <div className="flex items-center justify-between p-3 rounded-xl bg-[#171714] text-white">
              <div className="flex items-center gap-3">
                <span className="w-3 h-3 rounded-full bg-red-500 animate-ping" />
                <span className="font-mono text-xs font-bold text-red-400">
                  RECORDING VOICE NOTE · {formatTime(recordingSeconds)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={cancelVoiceNote}
                  className="px-3 py-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-xs font-mono font-bold cursor-pointer transition-colors"
                >
                  CANCEL
                </button>
                <button
                  type="button"
                  onClick={stopAndSendVoiceNote}
                  className="px-4 py-1.5 rounded-lg bg-[#D9F044] hover:bg-white text-[#171714] text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer transition-colors shadow"
                >
                  <Send size={13} />
                  <span>SEND NOTE</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSendMessage} className="flex items-end gap-2 sm:gap-3">
              {/* Photo Attachment Picker */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-2.5 rounded-full hover:bg-[#F0EBDD] text-[#77766f] hover:text-[#171714] transition-colors cursor-pointer shrink-0"
                title="Send a Photo"
              >
                <ImageIcon size={20} />
              </button>

              {/* Voice Note Button */}
              <button
                type="button"
                onClick={startRecordingVoiceNote}
                className="p-2.5 rounded-full hover:bg-[#F0EBDD] text-[#77766f] hover:text-[#D94C36] transition-colors cursor-pointer shrink-0"
                title="Record Voice Note"
              >
                <Mic size={20} />
              </button>

              {/* Text Input Area */}
              <div className="flex-1 relative">
                <textarea
                  value={inputText}
                  onChange={handleInputChange}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  placeholder={`Message ${partnerIdentity} (tag @bestie to loop in your AI confidant)...`}
                  rows={1}
                  className="w-full resize-none py-2.5 px-3.5 bg-[#F0EBDD]/50 border border-[#BEB4A4] focus:border-[#171714] rounded-xl text-sm focus:outline-none transition-colors"
                />
              </div>

              {/* Invite / Ask Close Friend Bestie */}
              <button
                type="button"
                onClick={handleInviteBestie}
                disabled={bestieThinking}
                className="px-3 py-2.5 rounded-full bg-[#EAE4D7] hover:bg-[#D9F044] text-[#141413] border border-[#141413]/30 pressable shrink-0 cursor-pointer flex items-center gap-1.5 text-[11px] font-mono font-bold disabled:opacity-50"
                title="Have Slappy Bestie reply & update archive/news/sections"
              >
                <Bot size={15} />
                <span className="hidden sm:inline">{bestieThinking ? 'THINKING' : 'BESTIE'}</span>
              </button>

              {/* Send Button */}
              <button
                type="submit"
                disabled={!inputText.trim()}
                className={`p-2.5 rounded-full pressable shrink-0 cursor-pointer ${inputText.trim()
                    ? 'bg-[#141413] text-[#D9F044] hover:bg-[#D9F044] hover:text-[#141413] shadow'
                    : 'bg-[#BEB4A4]/40 text-[#77766f] cursor-not-allowed'
                  }`}
                title="Send Message"
              >
                <Send size={18} />
              </button>
            </form>
          )}
        </div>
          </>
        )}

        {/* Image Zoom Lightbox */}
        {activeImageZoom && (
          <div
            onClick={() => setActiveImageZoom(null)}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-lg flex items-center justify-center p-4 cursor-zoom-out"
          >
            <img
              src={activeImageZoom}
              alt="Zoomed"
              className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl"
            />
            <button
              type="button"
              onClick={() => setActiveImageZoom(null)}
              className="absolute top-6 right-6 p-2 rounded-full bg-white/20 text-white hover:bg-white/40 transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
