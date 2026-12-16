import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Send,
  Heart,
  Zap,
  Smile,
  Volume2,
  VolumeX,
  Sparkles,
  Bot,
  Flame,
  Coffee,
  Music2,
} from 'lucide-react';
import { PetMood, applyPetInteraction } from '../../utils/petLogic';

export interface PetModalProps {
  isOpen: boolean;
  onClose: () => void;
  petMood: PetMood;
  onUpdateMood: (newMood: PetMood) => void;
  onTriggerAnimation: (anim: string) => void;
  onSetLoftMode: (mode: 'chill' | 'turn_up' | 'late_night' | 'chaos') => void;
  onStartGame: (gameType: string) => void;
  currentMode: string;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'pet';
  text: string;
  time: string;
}

export const PetModal: React.FC<PetModalProps> = ({
  isOpen,
  onClose,
  petMood,
  onUpdateMood,
  onTriggerAnimation,
  onSetLoftMode,
  onStartGame,
  currentMode,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'pet',
      text: "Yo John & partner! I was just doing 360-spins on the living room rug. What are we getting into right now? Dance party, trivia roast, or late night snacks?",
      time: 'Just now',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const speakText = (text: string) => {
    if (!voiceEnabled || !window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.pitch = 1.35;
      utterance.rate = 1.1;
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn('Speech synthesis error:', e);
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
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
          currentMode,
          history,
        }),
      });

      const data = await res.json();
      const replyText = data.reply || "I'm vibing to the beat! What's next?";

      const petMsg: ChatMessage = {
        id: String(Date.now() + 1),
        sender: 'pet',
        text: replyText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, petMsg]);
      speakText(replyText);

      // Execute structured tool calls
      if (Array.isArray(data.toolCalls)) {
        for (const tc of data.toolCalls) {
          if (tc.name === 'change_lighting' && tc.args?.mode) {
            onSetLoftMode(tc.args.mode);
          } else if (tc.name === 'play_animation' && tc.args?.animation) {
            onTriggerAnimation(tc.args.animation);
          } else if (tc.name === 'start_game' && tc.args?.gameType) {
            onStartGame(tc.args.gameType);
          }
        }
      }

      const nextMood = applyPetInteraction(petMood, 'chat');
      onUpdateMood(nextMood);
    } catch (err) {
      console.error('Pet chat failed:', err);
      const fallbackMsg: ChatMessage = {
        id: String(Date.now() + 1),
        sender: 'pet',
        text: "My neural antennas got a bit fuzzy, but I'm still ready to party! Let's blast the music!",
        time: 'Just now',
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickInteraction = (type: 'pet' | 'feed' | 'dance') => {
    const nextMood = applyPetInteraction(petMood, type);
    onUpdateMood(nextMood);

    if (type === 'pet') {
      onTriggerAnimation('celebrating');
      const msg: ChatMessage = {
        id: String(Date.now()),
        sender: 'pet',
        text: "*purrs happily* Best scritches ever! You two are my favorite humans in the galaxy.",
        time: 'Just now',
      };
      setMessages((prev) => [...prev, msg]);
      speakText(msg.text);
    } else if (type === 'feed') {
      onTriggerAnimation('jumping');
      const msg: ChatMessage = {
        id: String(Date.now()),
        sender: 'pet',
        text: "*munch munch* Turbo energy snacks! Battery charged to 100%! Ready to cause good chaos!",
        time: 'Just now',
      };
      setMessages((prev) => [...prev, msg]);
      speakText(msg.text);
    } else if (type === 'dance') {
      onTriggerAnimation('dancing');
      const msg: ChatMessage = {
        id: String(Date.now()),
        sender: 'pet',
        text: "LET'S GO! Moving like nobody's watching except the entire cyberpunk skyline!",
        time: 'Just now',
      };
      setMessages((prev) => [...prev, msg]);
      speakText(msg.text);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 clay-backdrop">
      <div className="relative w-full max-w-2xl clay-surface-elevated overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/60 bg-slate-900/40">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 clay-btn-blue flex items-center justify-center text-white shrink-0">
              <Bot size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="type-heading">Pixel</h2>
                <span className="text-slate-500" aria-hidden="true">·</span>
                <span className="type-kicker text-blue-400">Living AI Roommate</span>
              </div>
              <p className="type-meta text-slate-400">Playful · Mischievous · Music-Addicted</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setVoiceEnabled(!voiceEnabled)}
              className={`px-3 py-1.5 text-xs font-bold cursor-pointer ${
                voiceEnabled ? 'clay-btn-blue' : 'clay-btn-neutral text-slate-400'
              }`}
              title={voiceEnabled ? 'Mute voice synthesis' : 'Enable voice responses'}
            >
              <div className="flex items-center gap-1.5">
                {voiceEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
                <span className="hidden sm:inline">{voiceEnabled ? 'Voice On' : 'Voice Off'}</span>
              </div>
            </button>
            <button
              onClick={onClose}
              className="p-2 clay-btn-neutral text-slate-400 hover:text-white cursor-pointer"
            >
              <X size={17} />
            </button>
          </div>
        </div>

        {/* Pet Mood State Bar in Sunken Clay Wells */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 px-6 py-3.5 bg-slate-950/40 border-b border-slate-800 text-xs">
          <div className="clay-well p-2.5">
            <div className="flex justify-between text-slate-400 mb-1.5 font-medium">
              <span className="flex items-center gap-1">
                <Smile size={13} className="text-blue-400" /> Happiness
              </span>
              <span className="font-bold text-white">{petMood.happiness}%</span>
            </div>
            <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden shadow-inner">
              <div
                className="bg-blue-500 h-full rounded-full transition-all duration-300 shadow-[0_0_8px_rgba(59,130,246,0.5)]"
                style={{ width: `${petMood.happiness}%` }}
              />
            </div>
          </div>

          <div className="clay-well p-2.5">
            <div className="flex justify-between text-slate-400 mb-1.5 font-medium">
              <span className="flex items-center gap-1">
                <Zap size={13} className="text-amber-400" /> Energy
              </span>
              <span className="font-bold text-white">{petMood.energy}%</span>
            </div>
            <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden shadow-inner">
              <div
                className="bg-amber-400 h-full rounded-full transition-all duration-300 shadow-[0_0_8px_rgba(251,191,36,0.5)]"
                style={{ width: `${petMood.energy}%` }}
              />
            </div>
          </div>

          <div className="clay-well p-2.5">
            <div className="flex justify-between text-slate-400 mb-1.5 font-medium">
              <span className="flex items-center gap-1">
                <Heart size={13} className="text-rose-400" /> Affection
              </span>
              <span className="font-bold text-white">{petMood.affection}%</span>
            </div>
            <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden shadow-inner">
              <div
                className="bg-rose-500 h-full rounded-full transition-all duration-300 shadow-[0_0_8px_rgba(244,63,94,0.5)]"
                style={{ width: `${petMood.affection}%` }}
              />
            </div>
          </div>

          <div className="clay-well p-2.5">
            <div className="flex justify-between text-slate-400 mb-1.5 font-medium">
              <span className="flex items-center gap-1">
                <Sparkles size={13} className="text-cyan-400" /> Playfulness
              </span>
              <span className="font-bold text-white">{petMood.playfulness}%</span>
            </div>
            <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden shadow-inner">
              <div
                className="bg-cyan-400 h-full rounded-full transition-all duration-300 shadow-[0_0_8px_rgba(34,211,238,0.5)]"
                style={{ width: `${petMood.playfulness}%` }}
              />
            </div>
          </div>
        </div>

        {/* Tactile Prime Color Action Buttons */}
        <div className="flex items-center gap-2.5 px-6 py-3 border-b border-slate-800/80 overflow-x-auto scrollbar-none">
          <button
            onClick={() => handleQuickInteraction('pet')}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold clay-btn-red cursor-pointer whitespace-nowrap"
          >
            <Heart size={14} />
            <span>Pet Pixel</span>
          </button>
          <button
            onClick={() => handleQuickInteraction('feed')}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold clay-btn-yellow cursor-pointer whitespace-nowrap"
          >
            <Coffee size={14} />
            <span>Snack Treat</span>
          </button>
          <button
            onClick={() => handleQuickInteraction('dance')}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold clay-btn-blue cursor-pointer whitespace-nowrap"
          >
            <Music2 size={14} />
            <span>Dance Off!</span>
          </button>
          <button
            onClick={() => handleSendMessage('Roast us lovingly based on our memories!')}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold clay-btn-neutral hover:text-white cursor-pointer whitespace-nowrap"
          >
            <Flame size={14} className="text-rose-400" />
            <span>Roast Us!</span>
          </button>
        </div>

        {/* Chat History Container with Tactile Bubbles */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3.5 min-h-[250px] bg-slate-950/20">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  m.sender === 'user'
                    ? 'clay-btn-blue text-white rounded-tr-none'
                    : 'clay-surface text-slate-100 rounded-tl-none'
                }`}
              >
                {m.text}
              </div>
              <span className="text-[10px] text-slate-400 font-medium mt-1 px-1">{m.time}</span>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-2 text-xs text-blue-300 clay-surface px-4 py-2.5 w-fit">
              <Bot size={16} className="text-blue-400" />
              <span>Pixel is cooking up something mischievous...</span>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Tactile Inset Input Well */}
        <div className="p-4 bg-slate-950/60 border-t border-slate-800 flex items-center gap-2.5">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Talk to Pixel... (e.g. 'Turn up the party lights' or 'Tell us a joke')"
            className="flex-1 clay-well px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all"
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={!inputText.trim() || isLoading}
            className="px-5 py-3 clay-btn-blue disabled:opacity-40 text-sm font-bold flex items-center gap-2 cursor-pointer"
          >
            <Send size={15} />
            <span className="hidden sm:inline">Send</span>
          </button>
        </div>
      </div>
    </div>
  );
};
