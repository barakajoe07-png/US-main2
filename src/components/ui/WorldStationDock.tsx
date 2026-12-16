import React, { useState } from 'react';
import {
  Disc3,
  Play,
  Pause,
  Sparkles,
  Flame,
  Coffee,
  Heart,
  Music,
  Smile,
  ChevronUp,
  ChevronDown,
  Send,
  Zap,
  Pizza,
  Wine,
  Cookie,
  Gamepad2,
  Camera,
  Moon,
  ArrowLeft,
  Trophy,
  Mic,
  BookOpen,
  Compass,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { audioEngine, PLAYLIST, TrackInfo } from '../../utils/audioEngine';
import { PetMood } from '../../utils/petLogic';
import {
  PRESET_TRIVIA,
  PRESET_TRUTH_OR_DARE,
  DJ_WARS_ROUNDS,
  WHO_SAID_THAT_QUOTES,
} from '../../utils/gameLogic';

export interface WorldStationDockProps {
  activeStation: string;
  onSelectStation: (station: string) => void;
  onExitStation: () => void;
  currentMode: 'chill' | 'turn_up' | 'late_night' | 'chaos';
  onSetLoftMode: (mode: 'chill' | 'turn_up' | 'late_night' | 'chaos') => void;
  isPlayingMusic: boolean;
  onToggleMusic: () => void;
  currentTrack: TrackInfo;
  onSelectTrack: (trackId: string) => void;
  petMood: PetMood;
  onUpdatePetMood: (newMood: PetMood) => void;
  onTriggerPetAnimation: (anim: string) => void;
  onTriggerChaos: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onOpenPolaroidWall?: () => void;
  onOpenPoemsModal?: () => void;
  onOpenAtlasModal?: () => void;
  onOpenBeatGameModal?: () => void;
  onOpenLiveVoiceModal?: () => void;
}

export const WorldStationDock: React.FC<WorldStationDockProps> = ({
  activeStation,
  onSelectStation,
  onExitStation,
  currentMode,
  onSetLoftMode,
  isPlayingMusic,
  onToggleMusic,
  currentTrack,
  onSelectTrack,
  petMood,
  onUpdatePetMood,
  onTriggerPetAnimation,
  onTriggerChaos,
  isCollapsed,
  onToggleCollapse,
  onOpenPolaroidWall,
  onOpenPoemsModal,
  onOpenAtlasModal,
  onOpenBeatGameModal,
  onOpenLiveVoiceModal,
}) => {
  // Station-specific states
  // Fridge state
  const [fridgeNotification, setFridgeNotification] = useState<string | null>(null);

  // Bed Peace / Weed state
  const [weedNotification, setWeedNotification] = useState<string | null>(null);
  const [selectedStrain, setSelectedStrain] = useState('Bed Peace Haze');
  const [isBluntLit, setIsBluntLit] = useState(false);

  // Pet chat state
  const [petChatText, setPetChatText] = useState('');
  const [petReply, setPetReply] = useState<string>(
    "Yo Mr. & Mrs. Slappy! Rolling up, vibing to Jhené Aiko, or raiding the fridge? I'm down for whatever!"
  );
  const [isPetThinking, setIsPetThinking] = useState(false);

  // Arcade state
  const [arcadeTab, setArcadeTab] = useState<'who_said_that' | 'trivia' | 'truth_dare'>('who_said_that');
  const [todIndex, setTodIndex] = useState(0);
  const [triviaIndex, setTriviaIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({});
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);

  // DJ Wars Mini-Game State
  const [djWarsRoundIndex, setDjWarsRoundIndex] = useState(0);
  const [djWarsScore, setDjWarsScore] = useState(0);
  const [djWarsStreak, setDjWarsStreak] = useState(0);
  const [djWarsFeedback, setDjWarsFeedback] = useState<string | null>(null);
  const [djWarsActivePad, setDjWarsActivePad] = useState<string | null>(null);
  const [isDjWarsRunning, setIsDjWarsRunning] = useState(false);

  // Who Said That? Mini-Game State
  const [wstIndex, setWstIndex] = useState(0);
  const [wstSelectedSpeaker, setWstSelectedSpeaker] = useState<'Mr. Slappy' | 'Mrs. Slappy' | 'Both' | null>(null);
  const [wstScore, setWstScore] = useState(0);
  const [wstAnswered, setWstAnswered] = useState(false);

  // Secret Bedside Drawer State
  const [isDrawerUnlocked, setIsDrawerUnlocked] = useState(false);
  const [drawerPasscode, setDrawerPasscode] = useState('');
  const [drawerError, setDrawerError] = useState(false);

  // Coffee Table Challenge State
  const [rolledDice, setRolledDice] = useState<[number, number]>([4, 2]);
  const [currentChallenge, setCurrentChallenge] = useState<string | null>(null);

  // Gallery Inside Jokes state
  const [insideJokes, setInsideJokes] = useState([
    { id: '1', title: '3 AM Waffle House Escape', note: 'Mrs. Slappy declared hashbrowns the official food of our universe.', author: 'Mr. Slappy' },
    { id: '2', title: 'Bed Peace Sunday Mornings', note: 'Rolling up with Jhené Aiko on repeat while sunlight dances through the balcony.', author: 'Mrs. Slappy' },
    { id: '3', title: 'The Nano Banana Heist', note: 'Still laughing about the neon pop art museum trip where we swore we’d build our own loft.', author: 'Both' },
  ]);
  const [newJokeTitle, setNewJokeTitle] = useState('');
  const [newJokeNote, setNewJokeNote] = useState('');
  const [isAddingJoke, setIsAddingJoke] = useState(false);

  // Volume slider
  const [volume, setVolume] = useState(audioEngine.getVolume());

  // Handle Fridge snack grab
  const handleGrabSnack = (snackName: string, message: string, petBoost: Partial<PetMood>) => {
    audioEngine.playSfx('pop');
    setFridgeNotification(message);
    confetti({ particleCount: 40, spread: 50, origin: { y: 0.7 } });
    onTriggerPetAnimation('jumping');
    onUpdatePetMood({
      ...petMood,
      happiness: Math.min(100, petMood.happiness + (petBoost.happiness || 10)),
      energy: Math.min(100, petMood.energy + (petBoost.energy || 10)),
    });
    setTimeout(() => setFridgeNotification(null), 4000);
  };

  // Handle Weed actions
  const handleLightBlunt = () => {
    setIsBluntLit(true);
    audioEngine.playSfx('laser');
    setWeedNotification(`🔥 Lit up a fresh ${selectedStrain}! Sweet clouds rising over Bed Peace.`);
    onSetLoftMode('chill');
    confetti({ particleCount: 30, spread: 60, origin: { y: 0.6 } });
    setTimeout(() => setWeedNotification(null), 5000);
  };

  const handlePassBlunt = (target: 'Mr. Slappy' | 'Mrs. Slappy') => {
    audioEngine.playSfx('purr');
    setWeedNotification(`💨 Passed the blunt to ${target}! "Best smoke session in our universe."`);
    setTimeout(() => setWeedNotification(null), 4500);
  };

  const handleStrumGuitar = () => {
    audioEngine.playSfx('bell');
    setWeedNotification('🎸 Strummed smooth Bed Peace acoustic chords...');
    setTimeout(() => setWeedNotification(null), 3000);
  };

  // Handle Pet talk
  const handleSendPetTalk = async () => {
    if (!petChatText.trim() || isPetThinking) return;
    const text = petChatText.trim();
    setPetChatText('');
    setIsPetThinking(true);

    try {
      const res = await fetch('/api/pet/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          mood: petMood,
          currentMode,
          history: [],
        }),
      });
      const data = await res.json();
      setPetReply(data.reply || "Vibing to the maximum with Mr. & Mrs. Slappy!");
      audioEngine.playSfx('pop');
      onTriggerPetAnimation('dancing');
    } catch {
      setPetReply("Caught in a sweet smoke cloud, but I love you two!");
    } finally {
      setIsPetThinking(false);
    }
  };

  // Quick Pet interactions
  const handlePetAction = (action: 'pet' | 'snack' | 'dance' | 'roast') => {
    if (action === 'pet') {
      audioEngine.playSfx('purr');
      onTriggerPetAnimation('celebrating');
      onUpdatePetMood({ ...petMood, happiness: Math.min(100, petMood.happiness + 8), affection: Math.min(100, petMood.affection + 10) });
      setPetReply("*purrs happily* Mr. & Mrs. Slappy are the best loft parents in existence.");
    } else if (action === 'snack') {
      handleGrabSnack('Turbo Pet Bites', "Pixel munched a treat from the fridge! 100% hyped!", { happiness: 15, energy: 20 });
    } else if (action === 'dance') {
      audioEngine.playSfx('pop');
      onTriggerPetAnimation('dancing');
      setPetReply("Slappy dance-off initiated! Turn that bass up!");
    } else if (action === 'roast') {
      audioEngine.playSfx('pop');
      const roasts = [
        "Mr. Slappy says he has high tolerance, but who fell asleep 10 minutes into the movie on Bed Peace?",
        "Mrs. Slappy promised she was only getting 'one cookie' from the fridge, yet here we are!",
        "You two have been in Bed Peace so long you've practically become honorary pillows!",
      ];
      setPetReply(roasts[Math.floor(Math.random() * roasts.length)]);
    }
  };

  // Trivia handling
  const currentTrivia = PRESET_TRIVIA[triviaIndex];
  const handleSelectTriviaAnswer = (idx: number) => {
    if (isAnswerSubmitted) return;
    setSelectedOption(idx);
    setIsAnswerSubmitted(true);
    setUserAnswers((prev) => ({ ...prev, [currentTrivia.id]: idx }));
    if (idx === currentTrivia.correctIndex) {
      audioEngine.playSfx('pop');
      confetti({ particleCount: 35, spread: 45, origin: { y: 0.7 } });
    }
  };

  const handleNextTrivia = () => {
    setSelectedOption(null);
    setIsAnswerSubmitted(false);
    setTriviaIndex((prev) => (prev + 1) % PRESET_TRIVIA.length);
  };

  // Add Inside Joke
  const handleAddInsideJoke = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newJokeTitle.trim() || !newJokeNote.trim()) return;
    const joke = {
      id: String(Date.now()),
      title: newJokeTitle.trim(),
      note: newJokeNote.trim(),
      author: 'Mr. & Mrs. Slappy',
    };
    setInsideJokes((prev) => [joke, ...prev]);
    setNewJokeTitle('');
    setNewJokeNote('');
    setIsAddingJoke(false);
    audioEngine.playSfx('pop');
    confetti({ particleCount: 40, spread: 60, origin: { y: 0.7 } });
  };

  return (
    <div
      className={`fixed bottom-3 left-1/2 -translate-x-1/2 z-40 w-full max-w-4xl px-3 transition-all duration-300 ${
        isCollapsed ? 'translate-y-[calc(100%+1rem)]' : 'translate-y-0'
      }`}
    >
      {/* Collapse / Cinema Mode Tactile Game Toggle */}
      <div className="flex justify-center mb-1.5">
        <button
          onClick={onToggleCollapse}
          role="switch"
          aria-checked={!isCollapsed}
          aria-label={isCollapsed ? 'Extend HUD Controls' : 'Retract HUD for Cinema Mode'}
          className="cyber-hud px-4 py-1.5 text-[11px] font-mono font-bold text-slate-300 hover:text-white flex items-center gap-2 cursor-pointer shadow-lg transition-all border-cyan-500/40 hover:border-cyan-400 group"
        >
          <div className="cyber-corner-tl" />
          <div className="cyber-corner-br" />
          <span className={`w-2 h-2 rounded-full transition-colors ${isCollapsed ? 'cyber-led-off' : 'cyber-led-cyan'}`} />
          <span className="tracking-wider">
            {isCollapsed ? '[+] EXTEND HUD CONTROLS' : '[-] COCKPIT CINEMA RETRACT (H)'}
          </span>
          {isCollapsed ? <ChevronUp size={12} className="text-cyan-400" /> : <ChevronDown size={12} className="text-cyan-400" />}
        </button>
      </div>

      {/* Main Translucent In-World Cyber Console */}
      <div className="cyber-hud-elevated p-3 sm:p-4 border-cyan-500/40 shadow-[0_20px_50px_rgba(0,0,0,0.8)] backdrop-blur-none relative">
        <div className="cyber-corner-tl" />
        <div className="cyber-corner-br" />

        {/* =========================================================================
            HEADER BAR: Station Title & Return / Switch
            ========================================================================= */}
        <div className="flex flex-col gap-2 pb-2.5 mb-2.5 border-b border-cyan-500/20">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {activeStation !== 'overview' && (
                <button
                  onClick={onExitStation}
                  className="px-2.5 py-1 rounded bg-slate-900 border border-slate-600 hover:border-cyan-400 text-[10px] font-mono font-bold text-slate-200 hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
                  title="Back to Loft Overview (Esc)"
                >
                  <ArrowLeft size={12} className="text-cyan-400" />
                  <span className="text-cyan-300">[ESC]</span>
                  <span>OVERVIEW</span>
                </button>
              )}

              <span className="text-[11px] font-mono font-bold tracking-wider text-cyan-300 uppercase flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full cyber-led-cyan shrink-0" />
                {(activeStation === 'lounge' || activeStation === 'coffee_table') && 'LOUNGE · CARAMEL LEATHER & CHALLENGE DICE'}
                {activeStation === 'dj_booth' && 'DJ DECK · TURNTABLES & BEAT WARS'}
                {activeStation === 'fridge' && 'FRIDGE · MIDNIGHT MUNCHIES & SNACK BAY'}
                {(activeStation === 'bed_peace' || activeStation === 'rolling_tray') && 'BED PEACE · JHENÉ AIKO & HERBAL ROLLING'}
                {activeStation === 'memory' && 'ART WALL · POLAROIDS & INSIDE JOKES'}
                {activeStation === 'gaming' && 'ARCADE · COSMIC BEAT CATCHER & TRIVIA'}
                {activeStation === 'pet' && 'PIXEL · AI COMPANION & LIVE VOICE'}
                {activeStation === 'poems' && 'BOOKSHELF · POEMS & VERSE COLLECTION'}
                {(activeStation === 'balcony' || activeStation === 'atlas') && 'BALCONY & ATLAS · SKYLINE & WORLD PINS'}
                {activeStation === 'overview' && 'LOFT COCKPIT · 3D WORLD OVERVIEW'}
              </span>
            </div>
          </div>

          {/* Quick jump station selector bank */}
          <div className="flex items-center gap-1.5 flex-wrap py-0.5">
            {[
              { id: 'lounge', num: '01', label: 'LOUNGE', led: 'cyan' },
              { id: 'bed_peace', num: '02', label: 'BED PEACE', led: 'amber' },
              { id: 'fridge', num: '03', label: 'FRIDGE', led: 'cyan' },
              { id: 'dj_booth', num: '04', label: 'DJ DECK', led: 'amber' },
              { id: 'memory', num: '05', label: 'ART WALL', led: 'rose' },
              { id: 'gaming', num: '06', label: 'ARCADE', led: 'cyan' },
              { id: 'poems', num: '07', label: 'POEMS', led: 'amber' },
              { id: 'atlas', num: '08', label: 'ATLAS', led: 'cyan' },
              { id: 'pet', num: '09', label: 'PIXEL', led: 'cyan' },
            ].map((stn) => {
              const isActive = activeStation === stn.id || (stn.id === 'atlas' && activeStation === 'balcony');
              return (
                <button
                  key={stn.id}
                  onClick={() => onSelectStation(stn.id)}
                  className={`px-2 py-1 text-[10px] font-mono font-bold cursor-pointer transition-all flex items-center gap-1 whitespace-nowrap game-rocker-btn ${
                    isActive
                      ? stn.led === 'amber'
                        ? 'active-amber'
                        : stn.led === 'rose'
                        ? 'active-rose'
                        : 'active-cyan'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isActive
                        ? stn.led === 'amber'
                          ? 'cyber-led-amber'
                          : stn.led === 'rose'
                          ? 'cyber-led-rose'
                          : 'cyber-led-cyan'
                        : 'cyber-led-off'
                    }`}
                  />
                  <span className="opacity-60 text-[9px]">{stn.num}</span>
                  <span>{stn.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* =========================================================================
            STATION 1: DJ BOOTH & TURNTABLES
            ========================================================================= */}
        {activeStation === 'dj_booth' && (
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              {/* Playing Info & Scratch Controls */}
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  onClick={onToggleMusic}
                  className="w-11 h-11 rounded-2xl clay-btn-yellow flex items-center justify-center cursor-pointer shrink-0"
                >
                  {isPlayingMusic ? <Pause size={20} className="fill-current" /> : <Play size={20} className="fill-current ml-0.5" />}
                </button>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="type-title text-white">{currentTrack.title}</span>
                    <span className="type-kicker text-amber-400 font-mono">{currentTrack.tempoBpm} BPM</span>
                  </div>
                  <p className="type-meta text-slate-400">{currentTrack.description}</p>
                </div>
              </div>

              {/* Physical Scratch Button */}
              <button
                onClick={() => {
                  audioEngine.playSfx('scratch');
                  confetti({ particleCount: 20, spread: 30, origin: { y: 0.8 } });
                }}
                className="px-3.5 py-2 clay-btn-yellow text-slate-950 text-xs font-black flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Disc3 size={15} className="animate-spin" />
                <span>Scratch Vinyl!</span>
              </button>
            </div>

            {/* Track Scroll Bar */}
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1">
              {PLAYLIST.map((t) => {
                const isSelected = t.id === currentTrack.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => onSelectTrack(t.id)}
                    className={`px-3 py-1.5 text-xs font-bold whitespace-nowrap cursor-pointer transition-all flex items-center gap-1.5 ${
                      isSelected ? 'clay-btn-yellow text-slate-950 ring-1 ring-amber-300' : 'clay-well text-slate-300 hover:text-white'
                    }`}
                  >
                    <Music size={12} />
                    <span>{t.title}</span>
                  </button>
                );
              })}
            </div>

            {/* DJ Wars Interactive Mini-Game Section */}
            <div className="clay-well p-3 border border-amber-500/20">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg clay-btn-red flex items-center justify-center text-white">
                    <Trophy size={13} />
                  </div>
                  <div>
                    <span className="type-title text-white text-xs">Activity: DJ Wars Battle</span>
                    <span className="text-[10px] text-amber-400 font-mono ml-2">Score: {djWarsScore} pts · Streak: {djWarsStreak}x</span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setIsDjWarsRunning(!isDjWarsRunning);
                    if (!isDjWarsRunning) {
                      audioEngine.playSfx('portal');
                      onSetLoftMode('turn_up');
                    }
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-black cursor-pointer transition-all ${
                    isDjWarsRunning ? 'clay-btn-red text-white' : 'clay-btn-yellow text-slate-950'
                  }`}
                >
                  {isDjWarsRunning ? 'Pause Battle' : 'Start DJ Battle!'}
                </button>
              </div>

              {isDjWarsRunning ? (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <span className="text-slate-400">Challenger: </span>
                      <span className="text-rose-400 font-bold">{DJ_WARS_ROUNDS[djWarsRoundIndex].slappyChallenger}</span>
                      <p className="text-[11px] text-slate-300 italic mt-0.5">{DJ_WARS_ROUNDS[djWarsRoundIndex].quip}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-amber-400 font-mono font-bold text-xs">{DJ_WARS_ROUNDS[djWarsRoundIndex].targetBpm} BPM</span>
                      <div className="text-[10px] text-slate-400">{DJ_WARS_ROUNDS[djWarsRoundIndex].genreName}</div>
                    </div>
                  </div>

                  {/* Beat Pads */}
                  <div className="grid grid-cols-4 gap-2">
                    {['Kick 808', 'Vocal Chop', 'Vinyl Scratch', 'Soul Chords'].map((padName, pIdx) => {
                      const isTriggered = djWarsActivePad === padName;
                      return (
                        <button
                          key={padName}
                          onClick={() => {
                            setDjWarsActivePad(padName);
                            audioEngine.playSfx(pIdx === 2 ? 'scratch' : pIdx === 3 ? 'bell' : 'pop');
                            setDjWarsScore((prev) => prev + 25);
                            setDjWarsStreak((prev) => prev + 1);
                            setDjWarsFeedback(`✨ Perfect Beat Match! +25 (${padName})`);
                            confetti({ particleCount: 25, spread: 35, origin: { y: 0.75 } });
                            onTriggerPetAnimation('dancing');
                            setTimeout(() => setDjWarsActivePad(null), 250);
                            setTimeout(() => setDjWarsFeedback(null), 2000);
                          }}
                          className={`p-3 rounded-xl text-center cursor-pointer transition-all ${
                            isTriggered ? 'clay-btn-yellow scale-95 text-slate-950 ring-2 ring-amber-300' : 'clay-surface text-white hover:border-amber-400'
                          }`}
                        >
                          <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">Pad {pIdx + 1}</div>
                          <div className="text-xs font-black">{padName}</div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-emerald-400 font-bold">{djWarsFeedback || DJ_WARS_ROUNDS[djWarsRoundIndex].comboPrompt}</span>
                    <button
                      onClick={() => {
                        setDjWarsRoundIndex((prev) => (prev + 1) % DJ_WARS_ROUNDS.length);
                        audioEngine.playSfx('pop');
                      }}
                      className="px-2.5 py-1 text-[11px] font-bold clay-btn-neutral text-slate-300 hover:text-white cursor-pointer"
                    >
                      Next Challenger →
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-[11px] text-slate-400">
                  Tap "Start DJ Battle" to challenge Mr. or Mrs. Slappy to a live beat-matching competition with interactive rhythm pads.
                </p>
              )}
            </div>

            {/* Atmosphere Presets - Tactile 4-Way Cyber Mode Switch */}
            <div className="flex flex-wrap items-center gap-2 text-xs pt-1 border-t border-slate-800">
              <span className="text-[10px] font-mono text-cyan-400 font-bold mr-1 flex items-center gap-1">
                <Zap size={11} />
                <span>ATMOSPHERE TOGGLE:</span>
              </span>
              {(['chill', 'turn_up', 'late_night', 'chaos'] as const).map((mode) => {
                const isSelected = currentMode === mode;
                return (
                  <button
                    key={mode}
                    onClick={() => onSetLoftMode(mode)}
                    className={`px-3 py-1 rounded text-[11px] font-mono font-bold capitalize cursor-pointer transition-all flex items-center gap-1.5 game-rocker-btn ${
                      isSelected
                        ? mode === 'turn_up'
                          ? 'active-rose'
                          : mode === 'chaos'
                          ? 'active-amber'
                          : 'active-cyan'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isSelected
                          ? mode === 'turn_up'
                            ? 'cyber-led-rose'
                            : mode === 'chaos'
                            ? 'cyber-led-amber'
                            : 'cyber-led-cyan'
                          : 'cyber-led-off'
                      }`}
                    />
                    <span>{mode.replace('_', ' ')}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* =========================================================================
            STATION 2: MUNCHIES FRIDGE & SNACK BAR
            ========================================================================= */}
        {activeStation === 'fridge' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="type-title text-white">Munchies Refrigerator (Door Open!)</h3>
                <p className="type-meta text-slate-400">Grab real-time snacks for Mr. & Mrs. Slappy or feed Pixel</p>
              </div>
              {fridgeNotification && (
                <div className="type-title text-emerald-400 bg-emerald-950/80 px-3 py-1 rounded-lg border border-emerald-500/30">
                  {fridgeNotification}
                </div>
              )}
            </div>

            {/* Interactive Snack Tray */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              <button
                onClick={() => handleGrabSnack('Pizza', '🍕 Grabbed a hot crispy pizza slice for the couch!', { energy: 15, happiness: 10 })}
                className="clay-surface p-2.5 text-left hover:border-amber-400 cursor-pointer transition-all flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-1">
                  <Pizza size={18} className="text-amber-400" />
                  <span className="type-kicker text-amber-400">Munch</span>
                </div>
                <div className="type-title text-white text-xs">Hot Pizza Slice</div>
                <div className="type-meta text-slate-400">Late-night craving</div>
              </button>

              <button
                onClick={() => handleGrabSnack('Cinnamon Roll', '🥮 Glazed cinnamon roll shared in Bed Peace!', { energy: 20, happiness: 15 })}
                className="clay-surface p-2.5 text-left hover:border-rose-400 cursor-pointer transition-all flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-1">
                  <Cookie size={18} className="text-rose-400" />
                  <span className="type-kicker text-rose-400">Sweet</span>
                </div>
                <div className="type-title text-white text-xs">Cinnamon Rolls</div>
                <div className="type-meta text-slate-400">Sticky & warm</div>
              </button>

              <button
                onClick={() => handleGrabSnack('Cosmic Slush', '🥤 Iced berry slush with neon bubbles!', { energy: 10, happiness: 10 })}
                className="clay-surface p-2.5 text-left hover:border-cyan-400 cursor-pointer transition-all flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-1">
                  <Wine size={18} className="text-cyan-400" />
                  <span className="type-kicker text-cyan-400">Chilled</span>
                </div>
                <div className="type-title text-white text-xs">Cosmic Slush</div>
                <div className="type-meta text-slate-400">Berry refreshment</div>
              </button>

              <button
                onClick={() => handleGrabSnack('Edibles', '🍫 Special infused brownie! Maximum relaxation mode.', { energy: -5, happiness: 25 })}
                className="clay-surface p-2.5 text-left hover:border-purple-400 cursor-pointer transition-all flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-1">
                  <Sparkles size={18} className="text-purple-400" />
                  <span className="type-kicker text-purple-400">Herb</span>
                </div>
                <div className="type-title text-white text-xs">Brownie Edible</div>
                <div className="type-meta text-slate-400">Cozy couch lock</div>
              </button>

              <button
                onClick={() => handleGrabSnack('Turbo Snack', '⚡ Pixel leaped into the air and caught the treat!', { energy: 30, happiness: 30 })}
                className="clay-surface p-2.5 text-left hover:border-blue-400 cursor-pointer transition-all flex flex-col justify-between col-span-2 sm:col-span-1"
              >
                <div className="flex items-center justify-between mb-1">
                  <Zap size={18} className="text-blue-400" />
                  <span className="type-kicker text-blue-400">Pet</span>
                </div>
                <div className="type-title text-white text-xs">Turbo Pet Bites</div>
                <div className="type-meta text-slate-400">Pure joy boost</div>
              </button>
            </div>
          </div>
        )}

        {/* =========================================================================
            STATION 3: JHENÉ AIKO BED PEACE & ROLLING STATION
            ========================================================================= */}
        {(activeStation === 'bed_peace' || activeStation === 'rolling_tray') && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="type-title text-white">Jhené Aiko Bed Peace & Rolling Station</h3>
                <p className="type-meta text-slate-400">All-white king duvet · Teak nightstand · Acoustic chords & smoke</p>
              </div>
              {weedNotification && (
                <div className="type-title text-amber-300 bg-amber-950/80 px-3 py-1 rounded-lg border border-amber-500/30">
                  {weedNotification}
                </div>
              )}
            </div>

            {/* Weed Strains & Physical Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="type-meta text-slate-400">Pick Strain:</span>
              {['Bed Peace Haze', 'Purple Slappy Kush', 'Banana Dream', 'Cyber Gelato'].map((strain) => (
                <button
                  key={strain}
                  onClick={() => {
                    setSelectedStrain(strain);
                    audioEngine.playSfx('pop');
                  }}
                  className={`px-3 py-1 text-xs font-bold rounded-lg cursor-pointer transition-all ${
                    selectedStrain === strain ? 'clay-btn-yellow text-slate-950' : 'clay-well text-slate-400'
                  }`}
                >
                  🌿 {strain}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                onClick={handleLightBlunt}
                className="px-4 py-2 text-xs font-black clay-btn-yellow text-slate-950 flex items-center gap-1.5 cursor-pointer"
              >
                <Flame size={15} />
                <span>Light Up Joint</span>
              </button>

              <button
                onClick={() => handlePassBlunt('Mrs. Slappy')}
                className="px-3.5 py-2 text-xs font-bold clay-btn-blue text-white flex items-center gap-1.5 cursor-pointer"
              >
                <span>Pass to Mrs. Slappy</span>
              </button>

              <button
                onClick={() => handlePassBlunt('Mr. Slappy')}
                className="px-3.5 py-2 text-xs font-bold clay-btn-red text-white flex items-center gap-1.5 cursor-pointer"
              >
                <span>Pass to Mr. Slappy</span>
              </button>

              <button
                onClick={() => {
                  onSelectTrack('bed_peace_vibe');
                  onSetLoftMode('chill');
                  audioEngine.playSfx('pop');
                }}
                className="px-3.5 py-2 text-xs font-bold clay-btn-neutral text-amber-300 hover:text-white flex items-center gap-1.5 cursor-pointer"
              >
                <Music size={14} />
                <span>Play Bed Peace Soundtrack</span>
              </button>

              <button
                onClick={handleStrumGuitar}
                className="px-3 py-2 text-xs font-bold clay-well text-slate-300 hover:text-white flex items-center gap-1.5 cursor-pointer"
              >
                <span>🎸 Strum Guitar</span>
              </button>
            </div>

            {/* Secret Bedside Drawer (Teak Nightstand) */}
            <div className="clay-well p-3 border border-amber-500/30">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg clay-btn-yellow flex items-center justify-center text-slate-950 font-bold text-xs">
                    🔐
                  </div>
                  <span className="type-title text-white text-xs">Activity: Teak Nightstand Secret Drawer</span>
                </div>
                {isDrawerUnlocked && (
                  <button
                    onClick={() => {
                      setIsDrawerUnlocked(false);
                      audioEngine.playSfx('pop');
                    }}
                    className="px-2.5 py-1 text-[11px] font-bold clay-btn-neutral text-slate-300 cursor-pointer"
                  >
                    Lock Drawer
                  </button>
                )}
              </div>

              {!isDrawerUnlocked ? (
                <div className="flex flex-col sm:flex-row items-center gap-2.5">
                  <div className="flex-1 text-xs text-slate-300">
                    <span className="font-semibold text-amber-300">Locked Drawer: </span>
                    Passcode clue: What shines above our balcony, or coastal calm? (Try <span className="font-mono text-cyan-300">STARS</span> or <span className="font-mono text-cyan-300">COAST</span>)
                  </div>
                  <div className="flex items-center gap-1.5 w-full sm:w-auto">
                    <input
                      type="text"
                      maxLength={8}
                      value={drawerPasscode}
                      onChange={(e) => {
                        setDrawerPasscode(e.target.value.toUpperCase());
                        setDrawerError(false);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          const code = drawerPasscode.trim().toUpperCase();
                          if (['STARS', 'COAST', 'SLAPPY', 'LOVE', 'PEACE', 'JHENE'].includes(code)) {
                            setIsDrawerUnlocked(true);
                            audioEngine.playSfx('portal');
                            confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
                          } else {
                            setDrawerError(true);
                            audioEngine.playSfx('laser');
                          }
                        }
                      }}
                      placeholder="CODE (e.g. STARS)"
                      className="w-32 clay-surface px-3 py-1.5 text-xs font-mono font-bold text-white text-center uppercase tracking-wider focus:outline-none border border-amber-500/40"
                    />
                    <button
                      onClick={() => {
                        const code = drawerPasscode.trim().toUpperCase();
                        if (['STARS', 'COAST', 'SLAPPY', 'LOVE', 'PEACE', 'JHENE'].includes(code)) {
                          setIsDrawerUnlocked(true);
                          audioEngine.playSfx('portal');
                          confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
                        } else {
                          setDrawerError(true);
                          audioEngine.playSfx('laser');
                        }
                      }}
                      className="px-3.5 py-1.5 text-xs font-black clay-btn-yellow text-slate-950 cursor-pointer shrink-0"
                    >
                      Unlock
                    </button>
                  </div>
                  {drawerError && (
                    <span className="text-[11px] text-rose-400 font-bold">Incorrect code! Clue: STARS or COAST</span>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="text-[11px] font-bold text-emerald-400 flex items-center gap-1.5">
                    <span>✨ Drawer Unlocked: Handwritten Slappy Keepsakes & Love Letters</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div className="clay-surface p-2.5 border border-amber-500/30">
                      <div className="text-[10px] font-bold text-amber-400 uppercase tracking-wider mb-1">To Mrs. Slappy 💌</div>
                      <p className="text-slate-200 italic leading-relaxed text-[11px]">
                        "From singing Bed Peace in empty parking lots to building this whole universe together, there is no one else I'd ever want to raid the fridge with at 3 AM. You're my peace, my favorite laughter, and my home. Forever & always."
                      </p>
                      <div className="text-[10px] text-slate-400 text-right mt-1">— Mr. Slappy</div>
                    </div>
                    <div className="clay-surface p-2.5 border border-rose-500/30">
                      <div className="text-[10px] font-bold text-rose-400 uppercase tracking-wider mb-1">To Mr. Slappy 💌</div>
                      <p className="text-slate-200 italic leading-relaxed text-[11px]">
                        "Even when you swear you won't fall asleep during the movie and start snoring 6 minutes in, I look at you and know I won the jackpot. Thank you for dancing with me in grocery aisles and loving me completely."
                      </p>
                      <div className="text-[10px] text-slate-400 text-right mt-1">— Mrs. Slappy</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* =========================================================================
            STATION 3.5: CARAMEL LEATHER LOUNGE & COFFEE TABLE
            ========================================================================= */}
        {(activeStation === 'lounge' || activeStation === 'coffee_table') && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="type-title text-white">Caramel Leather Sectional & Living Room</h3>
                <p className="type-meta text-slate-400">Warm saddle leather · Moroccan rug · Ceramic his & hers mugs · Challenge Dice</p>
              </div>
              <button
                onClick={() => {
                  audioEngine.playSfx('purr');
                  confetti({ particleCount: 30, spread: 50, origin: { y: 0.7 } });
                  onUpdatePetMood({ ...petMood, happiness: Math.min(100, petMood.happiness + 15), affection: Math.min(100, petMood.affection + 20) });
                  onTriggerPetAnimation('jumping');
                }}
                className="px-3 py-1.5 text-xs font-bold clay-btn-red text-white flex items-center gap-1.5 cursor-pointer"
              >
                <Heart size={14} />
                <span>Cuddle on Sofa</span>
              </button>
            </div>

            {/* Quick Couch Relaxation Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => {
                  audioEngine.playSfx('pop');
                  setFridgeNotification('☕ Sipped warm coffee from the ceramic mug! Energy up!');
                  setTimeout(() => setFridgeNotification(null), 3500);
                }}
                className="px-3 py-1.5 text-xs font-bold clay-btn-neutral text-slate-200 hover:text-white flex items-center gap-1.5 cursor-pointer"
              >
                <Coffee size={14} className="text-amber-400" />
                <span>Sip Coffee (His & Hers)</span>
              </button>

              <button
                onClick={() => {
                  audioEngine.playSfx('pop');
                  onSetLoftMode('late_night');
                }}
                className="px-3 py-1.5 text-xs font-bold clay-btn-blue text-white flex items-center gap-1.5 cursor-pointer"
              >
                <Moon size={14} />
                <span>Dim Living Room Lights</span>
              </button>

              <button
                onClick={() => {
                  audioEngine.playSfx('bell');
                  onSelectStation('gaming');
                }}
                className="px-3 py-1.5 text-xs font-bold clay-btn-yellow text-slate-950 flex items-center gap-1.5 cursor-pointer"
              >
                <Gamepad2 size={14} />
                <span>Pick Up Game Controller</span>
              </button>
            </div>

            {/* Coffee Table Challenge Dice & Couple Truth/Chaos */}
            <div className="clay-well p-3 border border-amber-500/20">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg clay-btn-yellow flex items-center justify-center text-slate-950 font-black text-xs">
                    🎲
                  </div>
                  <span className="type-title text-white text-xs">Coffee Table Activity: Couple Challenge Dice</span>
                </div>
                <button
                  onClick={() => {
                    const d1 = Math.floor(Math.random() * 6) + 1;
                    const d2 = Math.floor(Math.random() * 6) + 1;
                    setRolledDice([d1, d2]);
                    audioEngine.playSfx('pop');
                    confetti({ particleCount: 30, spread: 45, origin: { y: 0.75 } });

                    const sum = d1 + d2;
                    let chal = '';
                    if (d1 === d2) {
                      chal = `🔥 DOUBLE ROLL (${d1} & ${d2})! Couple High-Five Dance & confess 1 unfiltered sweet secret to each other.`;
                    } else if (sum === 7 || sum === 11) {
                      chal = `✨ LUCKY ${sum}! Grab a munchies snack from the fridge and feed the first bite to each other.`;
                    } else if (sum >= 8) {
                      chal = `⚡ HIGH ROLL (${sum})! Turn on the DJ booth and hit a 30-second synchronized victory dance.`;
                    } else {
                      chal = `🛋️ COZY ROLL (${sum})! 20 seconds of uninterrupted cuddle time under the blanket.`;
                    }
                    setCurrentChallenge(chal);
                  }}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-black clay-btn-yellow text-slate-950 cursor-pointer"
                >
                  Roll Challenge Dice!
                </button>
              </div>

              <div className="flex items-center gap-3">
                {/* Visual 3D styled Dice */}
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-xl clay-surface flex items-center justify-center text-amber-400 font-mono font-black text-lg border border-amber-500/40">
                    {rolledDice[0]}
                  </div>
                  <span className="text-slate-400 font-bold">+</span>
                  <div className="w-10 h-10 rounded-xl clay-surface flex items-center justify-center text-cyan-400 font-mono font-black text-lg border border-cyan-500/40">
                    {rolledDice[1]}
                  </div>
                  <span className="text-slate-400 font-bold">=</span>
                  <div className="w-10 h-10 rounded-xl clay-btn-red flex items-center justify-center text-white font-mono font-black text-lg">
                    {rolledDice[0] + rolledDice[1]}
                  </div>
                </div>

                <div className="flex-1 text-xs text-slate-300">
                  {currentChallenge ? (
                    <p className="font-semibold text-amber-300">{currentChallenge}</p>
                  ) : (
                    <p className="text-slate-400 italic">
                      Roll the gold and cyan dice on the coffee table to trigger fun impromptu couple challenges, snacks, or dances!
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            STATION 4: ART WALL & INSIDE JOKES
            ========================================================================= */}
        {activeStation === 'memory' && (
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <div>
                <h3 className="type-title text-white flex items-center gap-2">
                  <span>📸 Shared Polaroid Memory Wall</span>
                  <span className="type-kicker text-rose-400 font-mono text-[10px]">Visual Archives</span>
                </h3>
                <p className="type-meta text-slate-400">Click any polaroid to flip, cycle memories, or start slideshow</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onOpenPolaroidWall?.()}
                  className="px-3.5 py-1.5 text-xs font-black clay-btn-yellow text-slate-950 flex items-center gap-1.5 cursor-pointer shadow-lg"
                >
                  <Camera size={14} />
                  <span>Open Full Polaroid Wall →</span>
                </button>
                <button
                  onClick={() => setIsAddingJoke(!isAddingJoke)}
                  className="px-3 py-1.5 text-xs font-bold clay-btn-red text-white cursor-pointer"
                >
                  {isAddingJoke ? 'Cancel' : '+ Pin Note'}
                </button>
              </div>
            </div>

            {/* Quick Polaroid Previews in Dock */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
              {[
                { title: 'Midnight Cookie Raid', date: 'Nov 3', img: '/images/slappy_vibes_poster_1793954947574.jpg', rot: '-2deg', tape: '#f43f5e' },
                { title: 'Bed Peace Sunday', date: 'Oct 28', img: '/images/bed_peace_poster_1793954947404.jpg', rot: '2.5deg', tape: '#fbbf24' },
                { title: 'Nano Banana Heist', date: 'Oct 14', img: '/images/nano_banana_art_1793954946983.jpg', rot: '-1.5deg', tape: '#38bdf8' },
                { title: 'Sunset Balcony Smoke', date: 'Sep 22', img: '/images/slappy_vibes_poster_1793954947574.jpg', rot: '3deg', tape: '#a855f7' },
              ].map((pol, pIdx) => (
                <div
                  key={pIdx}
                  onClick={() => onOpenPolaroidWall?.()}
                  className="group relative bg-[#faf7f2] text-slate-900 p-2 pb-2.5 rounded-sm shadow-md border border-stone-300 hover:scale-105 transition-all cursor-pointer select-none"
                  style={{ transform: `rotate(${pol.rot})` }}
                  title="Click to open in Polaroid Memory Wall"
                >
                  {/* Tape */}
                  <div
                    className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-8 h-2.5 shadow-xs transform -rotate-1 pointer-events-none opacity-80"
                    style={{ backgroundColor: pol.tape }}
                  />
                  <div className="w-full aspect-square bg-slate-900 rounded-2xs overflow-hidden mb-1.5 relative">
                    <img src={pol.img} alt={pol.title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
                  </div>
                  <div className="truncate font-serif font-bold text-slate-900 text-[10px] leading-tight">
                    {pol.title}
                  </div>
                  <div className="flex items-center justify-between text-[9px] text-stone-500 font-serif italic mt-0.5">
                    <span>{pol.date}</span>
                    <span className="text-rose-500 font-bold text-[8px]">Tap to view</span>
                  </div>
                </div>
              ))}
            </div>

            {isAddingJoke ? (
              <form onSubmit={handleAddInsideJoke} className="clay-surface p-3 space-y-2">
                <input
                  type="text"
                  required
                  value={newJokeTitle}
                  onChange={(e) => setNewJokeTitle(e.target.value)}
                  placeholder="Joke / Memory Title (e.g. Midnight Kitchen Raid)"
                  className="w-full clay-well px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none"
                />
                <textarea
                  required
                  rows={2}
                  value={newJokeNote}
                  onChange={(e) => setNewJokeNote(e.target.value)}
                  placeholder="What happened? Tell the funny, loving story..."
                  className="w-full clay-well px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none"
                />
                <div className="flex justify-end gap-2">
                  <button type="submit" className="px-4 py-1.5 text-xs font-bold clay-btn-red cursor-pointer">
                    Pin To 3D Wall
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {insideJokes.map((joke) => (
                  <div key={joke.id} className="clay-surface p-3 flex flex-col justify-between">
                    <div>
                      <div className="type-title text-white text-xs mb-1">{joke.title}</div>
                      <p className="type-body text-slate-300 text-[11px] leading-relaxed mb-2">"{joke.note}"</p>
                    </div>
                    <div className="type-meta text-rose-400 border-t border-slate-800 pt-1">
                      {joke.author}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            STATION 5: ARCADE GAMES & TRIVIA
            ========================================================================= */}
        {activeStation === 'gaming' && (
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Gamepad2 size={18} className="text-amber-400" />
                <h3 className="type-title text-white">Cyber Arcade: Couple Games & Rhythm</h3>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenBeatGameModal?.()}
                  data-testid="launch-beat-game-btn"
                  className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-mono font-black flex items-center gap-1.5 cursor-pointer shadow-lg"
                >
                  <Trophy size={13} />
                  <span>Play Cosmic Beat Catcher</span>
                </button>

                {/* Sub-tab Switcher */}
                <div className="flex items-center gap-1 clay-well p-1 rounded-xl">
                  <button
                    onClick={() => setArcadeTab('who_said_that')}
                    className={`px-2.5 py-1 text-xs font-bold rounded-lg cursor-pointer transition-all ${
                      arcadeTab === 'who_said_that' ? 'clay-btn-yellow text-slate-950' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Who Said That?
                  </button>
                  <button
                    onClick={() => setArcadeTab('trivia')}
                    className={`px-2.5 py-1 text-xs font-bold rounded-lg cursor-pointer transition-all ${
                      arcadeTab === 'trivia' ? 'clay-btn-blue text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Trivia
                  </button>
                  <button
                    onClick={() => setArcadeTab('truth_dare')}
                    className={`px-2.5 py-1 text-xs font-bold rounded-lg cursor-pointer transition-all ${
                      arcadeTab === 'truth_dare' ? 'clay-btn-red text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Truth/Dare
                  </button>
                </div>
              </div>
            </div>

            {/* TAB 1: WHO SAID THAT? (ACTIVITY 2) */}
            {arcadeTab === 'who_said_that' && (
              <div className="clay-well p-3 border border-amber-500/20 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="type-title text-amber-300 text-xs font-black">ACTIVITY: WHO SAID THAT?</span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Quote {wstIndex + 1} of {WHO_SAID_THAT_QUOTES.length}
                    </span>
                  </div>
                  <div className="text-xs font-mono font-bold text-amber-400">
                    Couple Score: {wstScore} pts
                  </div>
                </div>

                {/* Quote Display Card */}
                <div className="clay-surface p-3 text-center border border-amber-500/30">
                  <p className="type-title text-white text-sm sm:text-base italic leading-relaxed mb-1.5">
                    {WHO_SAID_THAT_QUOTES[wstIndex].quote}
                  </p>
                  <p className="type-meta text-slate-400 text-[11px]">
                    📍 Context: {WHO_SAID_THAT_QUOTES[wstIndex].context} · ({WHO_SAID_THAT_QUOTES[wstIndex].dateStr})
                  </p>
                </div>

                {/* Speaker Buttons */}
                <div className="grid grid-cols-3 gap-2">
                  {(['Mr. Slappy', 'Mrs. Slappy', 'Both'] as const).map((speaker) => {
                    const isSelected = wstSelectedSpeaker === speaker;
                    const isCorrect = speaker === WHO_SAID_THAT_QUOTES[wstIndex].speaker;

                    let btnStyle = 'clay-surface text-white hover:border-amber-400';
                    if (wstAnswered) {
                      if (isCorrect) {
                        btnStyle = 'clay-btn-yellow text-slate-950 ring-2 ring-emerald-400 font-black';
                      } else if (isSelected) {
                        btnStyle = 'clay-btn-red text-white';
                      } else {
                        btnStyle = 'opacity-40 clay-surface text-slate-400';
                      }
                    }

                    return (
                      <button
                        key={speaker}
                        disabled={wstAnswered}
                        onClick={() => {
                          setWstSelectedSpeaker(speaker);
                          setWstAnswered(true);
                          if (speaker === WHO_SAID_THAT_QUOTES[wstIndex].speaker) {
                            setWstScore((prev) => prev + 50);
                            audioEngine.playSfx('bell');
                            confetti({ particleCount: 40, spread: 60, origin: { y: 0.7 } });
                            onTriggerPetAnimation('celebrating');
                          } else {
                            audioEngine.playSfx('laser');
                            onTriggerPetAnimation('confused');
                          }
                        }}
                        className={`p-2.5 rounded-xl text-center text-xs font-bold cursor-pointer transition-all ${btnStyle}`}
                      >
                        {speaker === 'Mr. Slappy' && '🧢 '}
                        {speaker === 'Mrs. Slappy' && '👑 '}
                        {speaker === 'Both' && '⚡ '}
                        <span>{speaker}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Reaction & Next Button */}
                {wstAnswered && (
                  <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
                    <div className="text-slate-200">
                      <span className="font-bold text-amber-300">
                        {wstSelectedSpeaker === WHO_SAID_THAT_QUOTES[wstIndex].speaker ? '✅ Nailed it! ' : '❌ Plot Twist! '}
                      </span>
                      <span className="text-[11px] text-slate-300">
                        {WHO_SAID_THAT_QUOTES[wstIndex].reactionNote}
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        setWstSelectedSpeaker(null);
                        setWstAnswered(false);
                        setWstIndex((prev) => (prev + 1) % WHO_SAID_THAT_QUOTES.length);
                        audioEngine.playSfx('pop');
                      }}
                      className="px-3.5 py-1.5 rounded-lg text-xs font-black clay-btn-yellow text-slate-950 cursor-pointer shrink-0 ml-2"
                    >
                      Next Quote →
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: COUPLE TRIVIA */}
            {arcadeTab === 'trivia' && (
              <div className="clay-well p-3 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="type-title text-white text-xs">Trivia Q {triviaIndex + 1} of {PRESET_TRIVIA.length}</span>
                  <span className="type-kicker text-amber-400 uppercase font-mono">{currentTrivia.category}</span>
                </div>
                <div className="type-title text-white mb-2">{currentTrivia.question}</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {currentTrivia.options.map((opt, idx) => {
                    let style = 'clay-surface text-slate-200 hover:border-slate-500';
                    if (isAnswerSubmitted) {
                      if (idx === currentTrivia.correctIndex) style = 'clay-btn-blue text-white ring-2 ring-emerald-400';
                      else if (idx === selectedOption) style = 'clay-btn-red text-white';
                    }
                    return (
                      <button
                        key={idx}
                        onClick={() => handleSelectTriviaAnswer(idx)}
                        disabled={isAnswerSubmitted}
                        className={`p-2.5 text-left text-xs font-bold transition-all cursor-pointer ${style}`}
                      >
                        <span className="font-mono mr-1.5 opacity-70">[{String.fromCharCode(65 + idx)}]</span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {isAnswerSubmitted && (
                  <div className="flex items-center justify-between pt-2.5 mt-2 border-t border-slate-800">
                    <p className="type-meta text-slate-300">💡 {currentTrivia.funFact}</p>
                    <button
                      onClick={handleNextTrivia}
                      className="px-4 py-1.5 text-xs font-black clay-btn-yellow text-slate-950 cursor-pointer"
                    >
                      Next Question →
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: TRUTH OR DARE */}
            {arcadeTab === 'truth_dare' && (
              <div className="clay-well p-3 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="type-title text-white text-xs">Couples Truth or Dare</span>
                  <span className={`type-kicker uppercase font-mono px-2 py-0.5 rounded text-[10px] ${
                    PRESET_TRUTH_OR_DARE[todIndex].intensity === 'spicy' ? 'bg-rose-950 text-rose-300' : 'bg-blue-950 text-blue-300'
                  }`}>
                    {PRESET_TRUTH_OR_DARE[todIndex].intensity}
                  </span>
                </div>

                <div className="clay-surface p-3 text-center border border-slate-700">
                  <div className="text-[10px] uppercase font-bold text-amber-400 mb-1">
                    {PRESET_TRUTH_OR_DARE[todIndex].type === 'truth' ? '🔮 Truth' : '⚡ Dare'}
                  </div>
                  <p className="type-body text-white font-medium text-xs sm:text-sm leading-relaxed">
                    "{PRESET_TRUTH_OR_DARE[todIndex].text}"
                  </p>
                </div>

                <div className="flex items-center justify-between">
                  <button
                    onClick={() => {
                      audioEngine.playSfx('pop');
                      setTodIndex((prev) => (prev + 1) % PRESET_TRUTH_OR_DARE.length);
                    }}
                    className="px-3.5 py-1.5 text-xs font-bold clay-btn-neutral text-slate-200 hover:text-white cursor-pointer"
                  >
                    Shuffle Card 🎲
                  </button>
                  <button
                    onClick={() => {
                      audioEngine.playSfx('purr');
                      confetti({ particleCount: 35, spread: 50, origin: { y: 0.7 } });
                      onTriggerPetAnimation('celebrating');
                    }}
                    className="px-4 py-1.5 text-xs font-black clay-btn-yellow text-slate-950 cursor-pointer"
                  >
                    Challenge Completed! ✨
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            STATION 6: PIXEL THE AI ROOMMATE
            ========================================================================= */}
        {activeStation === 'pet' && (
          <div className="space-y-3">
            {/* Pixel Speech Bubble */}
            <div className="clay-well p-3 flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl clay-btn-blue flex items-center justify-center text-white shrink-0">
                <Smile size={20} />
              </div>
              <div className="flex-1">
                <div className="type-kicker text-blue-400 mb-0.5">Pixel Says:</div>
                <p className="type-body text-white font-medium text-xs leading-relaxed">
                  {isPetThinking ? 'Thinking of something witty...' : `"${petReply}"`}
                </p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenLiveVoiceModal?.()}
                data-testid="launch-live-voice-btn"
                className="px-3.5 py-1.5 text-xs font-mono font-black bg-cyan-400 hover:bg-cyan-300 text-slate-950 rounded-lg flex items-center gap-1.5 cursor-pointer"
              >
                <Mic size={13} />
                <span>Live Voice Call</span>
              </button>

              <button
                onClick={() => handlePetAction('pet')}
                className="px-3 py-1.5 text-xs font-bold clay-btn-red text-white flex items-center gap-1.5 cursor-pointer"
              >
                <Heart size={13} />
                <span>Pet Pixel</span>
              </button>

              <button
                onClick={() => handlePetAction('snack')}
                className="px-3 py-1.5 text-xs font-bold clay-btn-yellow text-slate-950 flex items-center gap-1.5 cursor-pointer"
              >
                <Cookie size={13} />
                <span>Give Fridge Snack</span>
              </button>

              <button
                onClick={() => handlePetAction('dance')}
                className="px-3 py-1.5 text-xs font-bold clay-btn-blue text-white flex items-center gap-1.5 cursor-pointer"
              >
                <Zap size={13} />
                <span>Dance Off</span>
              </button>

              <button
                onClick={() => handlePetAction('roast')}
                className="px-3 py-1.5 text-xs font-bold clay-btn-neutral text-rose-300 hover:text-white flex items-center gap-1.5 cursor-pointer"
              >
                <Flame size={13} />
                <span>Slappy Couple Roast</span>
              </button>
            </div>

            {/* In-World Whisper / Chat Input */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={petChatText}
                onChange={(e) => setPetChatText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendPetTalk()}
                placeholder="Talk to Pixel in-world... (e.g. 'What snack should we eat?' or 'Play some Jhené Aiko')"
                className="flex-1 clay-well px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none"
              />
              <button
                onClick={handleSendPetTalk}
                disabled={!petChatText.trim() || isPetThinking}
                className="px-4 py-2 text-xs font-bold clay-btn-blue text-white flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Send size={13} />
                <span>Talk</span>
              </button>
            </div>
          </div>
        )}

        {/* =========================================================================
            STATION 7: POETRY & VERSE BOOKSHELF
            ========================================================================= */}
        {activeStation === 'poems' && (
          <div className="space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="type-title text-white">Poetry & Verse Bookshelf</h3>
                <p className="type-meta text-slate-400">Curated anthology, handwritten stanzas & collaborative verse co-writing</p>
              </div>
              <button
                type="button"
                onClick={() => onOpenPoemsModal?.()}
                className="px-4 py-2 text-xs font-mono font-black clay-btn-yellow text-slate-950 flex items-center gap-1.5 cursor-pointer"
              >
                <BookOpen size={14} />
                <span>Open Poems Collection →</span>
              </button>
            </div>

            <div className="p-3 clay-surface text-amber-100 text-xs italic font-serif leading-relaxed border border-amber-500/20">
              “Sunlight spills across the balcony rail, coffee steam curls where acoustic chords sail. Up here in Bed Peace every second will last.”
            </div>
          </div>
        )}

        {/* =========================================================================
            STATION 8: SUNSET BALCONY & WORLD ATLAS
            ========================================================================= */}
        {(activeStation === 'balcony' || activeStation === 'atlas') && (
          <div className="space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="type-title text-white">Starlit Balcony & Couple World Atlas</h3>
                <p className="type-meta text-slate-400">Pin unforgettable date coordinates, explore routes & search local date spots</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenAtlasModal?.()}
                  className="px-4 py-2 text-xs font-mono font-black bg-cyan-400 hover:bg-cyan-300 text-slate-950 rounded-xl flex items-center gap-1.5 cursor-pointer"
                >
                  <Compass size={14} />
                  <span>Open Interactive Atlas →</span>
                </button>
                <button
                  onClick={() => {
                    audioEngine.playSfx('portal');
                    onSetLoftMode('late_night');
                  }}
                  className="px-3 py-2 text-xs font-bold clay-btn-blue text-white cursor-pointer"
                >
                  Late Night Mode
                </button>
              </div>
            </div>

            <div className="p-3 clay-surface text-slate-100 text-xs italic font-serif leading-relaxed">
              "For Mr. & Mrs. Slappy: When the world outside gets loud, this balcony, our cozy bed, and our universe will always be safe and warm."
            </div>
          </div>
        )}

        {/* =========================================================================
            DEFAULT: OVERVIEW MODE QUICK CONTROLS
            ========================================================================= */}
        {activeStation === 'overview' && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-black/50 px-2.5 py-1.5 rounded-lg border border-cyan-500/30">
                <button
                  onClick={onToggleMusic}
                  className="w-8 h-8 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 flex items-center justify-center cursor-pointer shrink-0 shadow-[0_0_10px_rgba(251,191,36,0.5)] transition-transform active:scale-95"
                  title={isPlayingMusic ? 'Pause audio' : 'Play audio'}
                >
                  {isPlayingMusic ? <Pause size={14} className="fill-current" /> : <Play size={14} className="fill-current ml-0.5" />}
                </button>
                <div>
                  <div className="text-[11px] font-mono font-bold text-white truncate max-w-[140px] sm:max-w-[190px]">
                    {currentTrack.title}
                  </div>
                  <div className="text-[9px] font-mono text-cyan-400">
                    Click 3D stations or open tools
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Station & Feature Launch Controls */}
            <div className="flex items-center gap-1.5 flex-wrap justify-center">
              <button
                type="button"
                onClick={() => onOpenPoemsModal?.()}
                data-testid="dock-open-poems"
                className="px-2.5 py-1 text-[10px] font-mono font-bold text-amber-200 game-rocker-btn flex items-center gap-1 cursor-pointer"
              >
                <BookOpen size={11} className="text-amber-400" />
                <span>POEMS</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenPolaroidWall?.()}
                data-testid="dock-open-polaroids"
                className="px-2.5 py-1 text-[10px] font-mono font-bold text-rose-200 game-rocker-btn flex items-center gap-1 cursor-pointer"
              >
                <Camera size={11} className="text-rose-400" />
                <span>POLAROIDS</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenAtlasModal?.()}
                data-testid="dock-open-atlas"
                className="px-2.5 py-1 text-[10px] font-mono font-bold text-cyan-200 game-rocker-btn flex items-center gap-1 cursor-pointer"
              >
                <Compass size={11} className="text-cyan-400" />
                <span>ATLAS</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenBeatGameModal?.()}
                data-testid="dock-open-arcade"
                className="px-2.5 py-1 text-[10px] font-mono font-bold text-slate-200 game-rocker-btn flex items-center gap-1 cursor-pointer"
              >
                <Gamepad2 size={11} className="text-amber-400" />
                <span>BEAT GAME</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenLiveVoiceModal?.()}
                data-testid="dock-open-voice"
                className="px-2.5 py-1 text-[10px] font-mono font-bold text-emerald-200 game-rocker-btn flex items-center gap-1 cursor-pointer"
              >
                <Mic size={11} className="text-emerald-400" />
                <span>VOICE</span>
              </button>
              <button
                onClick={onTriggerChaos}
                className="px-3 py-1 text-[10px] font-mono font-black text-white bg-rose-600 hover:bg-rose-500 rounded border border-rose-400 shadow-[0_0_12px_rgba(244,63,94,0.6)] cursor-pointer active:scale-95 transition-all"
              >
                CHAOS!
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
