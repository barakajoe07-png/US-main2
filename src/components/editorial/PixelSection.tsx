import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Send,
  Heart,
  Coffee,
  Music2,
  Flame,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  Bot,
} from 'lucide-react';
import { PetMood, applyPetInteraction } from '../../utils/petLogic';
import { audioEngine } from '../../utils/audioEngine';
import { useUserIdentity } from '../../context/UserIdentityContext';

export interface PixelSectionProps {
  petMood: PetMood;
  onUpdateMood: (next: PetMood) => void;
  onSelectTrack: (trackId: string) => void;
  onOpenGames: (tab: 'beat' | 'trivia' | 'truth_dare' | 'roast') => void;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'pet';
  text: string;
  time: string;
}

interface TranscriptEntry {
  id: string;
  speaker: 'You' | 'Pixel';
  text: string;
}

function floatToInt16Base64(float32: Float32Array): string {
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

function base64ToFloat32(base64: string): Float32Array {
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

export const PixelSection: React.FC<PixelSectionProps> = ({
  petMood,
  onUpdateMood,
  onSelectTrack,
  onOpenGames,
}) => {
  const { identity, partner, profile } = useUserIdentity();
  // Text Chat State
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome_1',
      sender: 'pet',
      text: "Good evening, Mr. & Mrs. Slappy. I've curled up near the record sleeve stack — want music, a playful roast, or a live voice chat?",
      time: 'Just now',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSendMessage = async (presetText?: string) => {
    const text = (presetText || inputText).trim();
    if (!text || isLoading) return;

    const userMsg: ChatMessage = {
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
            if (tc.args.mode === 'turn_up') onSelectTrack('cyber_rave');
            else if (tc.args.mode === 'late_night') onSelectTrack('sunset_balcony');
            else if (tc.args.mode === 'chaos') onSelectTrack('chaos_groove');
            else onSelectTrack('bed_peace_vibe');
          } else if (tc.name === 'start_game' && tc.args?.gameType) {
            if (tc.args.gameType === 'truth_or_dare') onOpenGames('truth_dare');
            else if (tc.args.gameType === 'roast_battle') onOpenGames('roast');
            else onOpenGames('trivia');
          }
        }
      }

      onUpdateMood(applyPetInteraction(petMood, 'chat'));
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: String(Date.now() + 1),
          sender: 'pet',
          text: 'Lost the connection for a beat — try sending that note again.',
          time: 'Just now',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickInteraction = (type: 'pet' | 'feed' | 'dance') => {
    onUpdateMood(applyPetInteraction(petMood, type));
    audioEngine.playSfx(type === 'pet' ? 'purr' : 'pop');
    const copy =
      type === 'pet'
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
  const [voiceStatus, setVoiceStatus] = useState<'idle' | 'connecting' | 'connected' | 'error'>('idle');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [transcripts, setTranscripts] = useState<TranscriptEntry[]>([]);

  const wsRef = useRef<WebSocket | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const isMutedRef = useRef<boolean>(false);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);

  useEffect(() => {
    isMutedRef.current = isMicMuted;
  }, [isMicMuted]);

  const clearPlaybackQueue = useCallback(() => {
    activeSourcesRef.current.forEach((src) => {
      try {
        src.stop();
      } catch {
        // Ignore already stopped
      }
    });
    activeSourcesRef.current = [];
    nextStartTimeRef.current = outputCtxRef.current ? outputCtxRef.current.currentTime : 0;
  }, []);

  const schedulePcm24kChunk = useCallback((base64Audio: string) => {
    const ctx = outputCtxRef.current;
    if (!ctx) return;
    if (ctx.state === 'suspended') void ctx.resume();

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

  const stopVoiceSession = useCallback(() => {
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
      } catch {
        // Already closed
      }
      wsRef.current = null;
    }
    setVoiceStatus('idle');
  }, [clearPlaybackQueue]);

  useEffect(() => {
    return () => stopVoiceSession();
  }, [stopVoiceSession]);

  const startVoiceCall = useCallback(async () => {
    setVoiceError(null);
    setVoiceStatus('connecting');
    audioEngine.playSfx('pop');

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
        if (isMutedRef.current) return;
        const activeWs = wsRef.current;
        if (!activeWs || activeWs.readyState !== WebSocket.OPEN) return;
        const base64 = floatToInt16Base64(e.inputBuffer.getChannelData(0));
        activeWs.send(JSON.stringify({ audio: base64 }));
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.ready) setVoiceStatus('connected');
          if (msg.audio) schedulePcm24kChunk(msg.audio);
          if (msg.interrupted) clearPlaybackQueue();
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
        } catch {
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
    } catch (err: any) {
      stopVoiceSession();
      setVoiceError(err?.message || 'Microphone permission or audio device unavailable.');
      setVoiceStatus('error');
    }
  }, [clearPlaybackQueue, schedulePcm24kChunk, stopVoiceSession]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-10">
      {/* Header */}
      <div className="space-y-2.5">
        <div className="editorial-kicker">06 / Pixel</div>
        <h1 className="font-display text-3xl sm:text-5xl font-normal tracking-tight text-[#1F1B18]">
          A quiet word with our companion.
        </h1>
        <p className="text-sm sm:text-[15px] text-[#5C534D]">
          Daily check-ins, affectionate teases, and live voice conversations.
        </p>
      </div>

      {/* 2-Column Companion Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Mood Check & Live Voice Card */}
        <div className="lg:col-span-5 space-y-6">
          <div className="editorial-card p-6 space-y-5">
            <div className="flex items-center gap-3.5 border-b border-[#EAE1D8] pb-4">
              <div className="w-11 h-11 rounded-full bg-[#F5EFEA] border border-[#DDD2C7] flex items-center justify-center text-[#7D3C46]">
                <Bot size={20} />
              </div>
              <div>
                <h2 className="font-display text-xl text-[#1F1B18]">Pixel</h2>
                <p className="text-xs text-[#8A8078]">Companion · Always awake past midnight</p>
              </div>
            </div>

            {/* Clean Meters */}
            <div className="space-y-3 text-xs">
              {(
                [
                  { label: 'Happiness', val: petMood.happiness },
                  { label: 'Energy', val: petMood.energy },
                  { label: 'Affection', val: petMood.affection },
                  { label: 'Playfulness', val: petMood.playfulness },
                ] as { label: string; val: number }[]
              ).map((m) => (
                <div key={m.label} className="space-y-1">
                  <div className="flex justify-between text-[#5C534D]">
                    <span>{m.label}</span>
                    <span className="font-mono text-[#1F1B18]">{m.val}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#EAE1D8] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#7D3C46] transition-all duration-300"
                      style={{ width: `${m.val}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Companion Interactions */}
            <div className="pt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleQuickInteraction('pet')}
                className="px-3 py-1.5 rounded border border-[#D8CEC4] bg-white hover:border-[#7D3C46] text-xs font-medium text-[#1F1B18] flex items-center gap-1.5 cursor-pointer"
              >
                <Heart size={12} className="text-[#7D3C46]" />
                <span>Scritches</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickInteraction('feed')}
                className="px-3 py-1.5 rounded border border-[#D8CEC4] bg-white hover:border-[#7D3C46] text-xs font-medium text-[#1F1B18] flex items-center gap-1.5 cursor-pointer"
              >
                <Coffee size={12} className="text-[#7D3C46]" />
                <span>Share Treat</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickInteraction('dance')}
                className="px-3 py-1.5 rounded border border-[#D8CEC4] bg-white hover:border-[#7D3C46] text-xs font-medium text-[#1F1B18] flex items-center gap-1.5 cursor-pointer"
              >
                <Music2 size={12} className="text-[#7D3C46]" />
                <span>Dance</span>
              </button>
              <button
                type="button"
                onClick={() => void handleSendMessage('Roast us gently based on our memories!')}
                className="px-3 py-1.5 rounded border border-[#D8CEC4] bg-white hover:border-[#7D3C46] text-xs font-medium text-[#1F1B18] flex items-center gap-1.5 cursor-pointer"
              >
                <Flame size={12} className="text-[#7D3C46]" />
                <span>Tease Us</span>
              </button>
            </div>
          </div>

          {/* Live Voice Channel Card */}
          <div className="editorial-card p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="editorial-kicker text-[#7D3C46]">Voice Line</div>
                <h3 className="font-display text-lg text-[#1F1B18]">Call Pixel Live</h3>
              </div>
              {voiceStatus === 'connected' ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setIsMicMuted((prev) => !prev)}
                    className="px-3 py-1.5 rounded border border-[#D8CEC4] bg-white text-xs font-medium text-[#1F1B18] flex items-center gap-1 cursor-pointer"
                  >
                    {isMicMuted ? <MicOff size={12} /> : <Mic size={12} />}
                    <span>{isMicMuted ? 'Unmute' : 'Mute'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={stopVoiceSession}
                    className="px-3 py-1.5 rounded bg-[#7D3C46] text-white text-xs font-medium flex items-center gap-1 cursor-pointer"
                  >
                    <PhoneOff size={12} />
                    <span>End</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={startVoiceCall}
                  disabled={voiceStatus === 'connecting'}
                  data-testid="pixel-voice-call-btn"
                  className="px-4 py-2 rounded bg-[#26201C] hover:bg-[#3A312B] disabled:opacity-50 text-[#FAF7F2] text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                >
                  <PhoneCall size={13} />
                  <span>{voiceStatus === 'connecting' ? 'Connecting...' : 'Start Voice Call'}</span>
                </button>
              )}
            </div>

            {voiceError && (
              <p className="text-xs text-[#7D3C46] bg-[#FAF0F0] border border-[#E5CCCC] p-2.5 rounded">
                {voiceError}
              </p>
            )}

            <div className="bg-[#F5EFEA] border border-[#E4DAD1] rounded p-3 space-y-1.5 min-h-[96px] max-h-40 overflow-y-auto text-xs">
              {transcripts.length === 0 ? (
                <p className="text-[#8A8078] text-center py-6">
                  Open a live two-way voice call to speak aloud with Pixel.
                </p>
              ) : (
                transcripts.map((t) => (
                  <div key={t.id} className="text-[#3B332E]">
                    <span className="font-semibold text-[#7D3C46]">{t.speaker}: </span>
                    <span>{t.text}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right: Letter-Style Written Conversation */}
        <div className="lg:col-span-7 editorial-card flex flex-col h-[560px]">
          <div className="px-6 py-4 border-b border-[#EAE1D8] flex items-center justify-between">
            <span className="editorial-kicker">Written Exchange</span>
            <span className="text-xs text-[#8A8078]">Direct Note</span>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[84%] rounded px-4 py-3 text-sm leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-[#26201C] text-[#FAF7F2]'
                      : 'bg-[#F5EFEA] border border-[#E4DAD1] text-[#1F1B18]'
                  }`}
                >
                  {m.text}
                </div>
                <span className="text-[10px] text-[#8A8078] mt-1">{m.time}</span>
              </div>
            ))}

            {isLoading && (
              <div className="text-xs text-[#7D3C46] italic">Pixel is writing back...</div>
            )}
            <div ref={chatEndRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSendMessage();
            }}
            className="p-4 border-t border-[#EAE1D8] bg-[#F8F4EF] flex items-center gap-2.5"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Write a note to Pixel..."
              className="flex-1 editorial-input px-3.5 py-2.5 text-sm rounded"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isLoading}
              className="px-4 py-2.5 bg-[#26201C] hover:bg-[#3A312B] disabled:opacity-40 text-[#FAF7F2] text-xs font-medium rounded flex items-center gap-1.5 cursor-pointer"
            >
              <Send size={13} />
              <span>Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
