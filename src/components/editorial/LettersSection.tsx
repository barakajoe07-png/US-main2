import React, { useState, useEffect } from 'react';
import {
  Mail,
  Lock,
  Unlock,
  Sparkles,
  Heart,
  Clock,
  Disc3,
  Calendar,
  X,
  Plus,
  Check,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  OpenWhenLetter,
  TimeCapsule,
  INITIAL_OPEN_WHEN_LETTERS,
  INITIAL_TIME_CAPSULES,
  OPEN_WHEN_STORAGE_KEY,
  TIME_CAPSULE_STORAGE_KEY,
} from '../../utils/openWhenLetters';
import { EDITORIAL_PHOTOS } from '../../utils/editorialMedia';
import { useUserIdentity } from '../../context/UserIdentityContext';

export interface LettersSectionProps {
  onPlayTrack: (trackId: string) => void;
}

export const LettersSection: React.FC<LettersSectionProps> = ({ onPlayTrack }) => {
  const { identity, partner, profile } = useUserIdentity();

  // Letters state (local storage backed)
  const [letters, setLetters] = useState<OpenWhenLetter[]>(() => {
    try {
      const stored = localStorage.getItem(OPEN_WHEN_STORAGE_KEY);
      if (stored) return JSON.parse(stored);
    } catch {}
    return INITIAL_OPEN_WHEN_LETTERS;
  });

  // Time capsules state
  const [capsules, setCapsules] = useState<TimeCapsule[]>(() => {
    try {
      const stored = localStorage.getItem(TIME_CAPSULE_STORAGE_KEY);
      if (stored) return JSON.parse(stored);
    } catch {}
    return INITIAL_TIME_CAPSULES;
  });

  // Active opened letter modal + 3D cracking wax seal transition
  const [readingLetter, setReadingLetter] = useState<OpenWhenLetter | null>(null);
  const [crackingLetterId, setCrackingLetterId] = useState<string | null>(null);

  // New letter modal state
  const [isAddLetterOpen, setIsAddLetterOpen] = useState(false);
  const [newTrigger, setNewTrigger] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newPrescription, setNewPrescription] = useState('');
  const [newAuthor, setNewAuthor] = useState<OpenWhenLetter['author']>(identity);
  const [newSealColor, setNewSealColor] = useState('#7D3C46');
  const [isDraftingWithAI, setIsDraftingWithAI] = useState(false);

  // New capsule modal state
  const [isAddCapsuleOpen, setIsAddCapsuleOpen] = useState(false);
  const [newCapsuleTitle, setNewCapsuleTitle] = useState('');
  const [newCapsulePrediction, setNewCapsulePrediction] = useState('');
  const [newCapsuleSecret, setNewCapsuleSecret] = useState('');
  const [newCapsuleDate, setNewCapsuleDate] = useState('2028-12-31');

  // Countdown timer ticker
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const persistLetters = (updated: OpenWhenLetter[]) => {
    setLetters(updated);
    try {
      localStorage.setItem(OPEN_WHEN_STORAGE_KEY, JSON.stringify(updated));
    } catch {}
  };

  const persistCapsules = (updated: TimeCapsule[]) => {
    setCapsules(updated);
    try {
      localStorage.setItem(TIME_CAPSULE_STORAGE_KEY, JSON.stringify(updated));
    } catch {}
  };

  const handleOpenLetter = (letter: OpenWhenLetter) => {
    setCrackingLetterId(letter.id);
    setTimeout(() => {
      setCrackingLetterId(null);
      if (!letter.isOpened) {
        const updated = letters.map((l) =>
          l.id === letter.id
            ? {
                ...l,
                isOpened: true,
                openedAt: new Date().toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                }),
              }
            : l
        );
        persistLetters(updated);
        confetti({
          particleCount: 35,
          spread: 50,
          colors: [letter.sealColor, '#1F1B18', '#FAF7F2'],
        });
      }
      setReadingLetter(letter);
    }, 440);
  };

  const handleCreateLetter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTrigger.trim() || !newContent.trim()) return;

    const newL: OpenWhenLetter = {
      id: `ow_${Date.now()}`,
      trigger: newTrigger.trim(),
      mood: 'late_night',
      sealColor: newSealColor,
      sealLabel: 'BREAK WAX SEAL',
      isOpened: false,
      author: newAuthor,
      content: newContent.trim(),
      prescription: newPrescription.trim() || 'Prescription: Take a breath, smile, and text me immediately.',
      songTrackId: 'bed_peace_vibe',
    };

    persistLetters([newL, ...letters]);
    setIsAddLetterOpen(false);
    setNewTrigger('');
    setNewContent('');
    setNewPrescription('');
  };

  const handleCreateCapsule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCapsuleTitle.trim() || !newCapsuleSecret.trim()) return;

    const newCap: TimeCapsule = {
      id: `cap_${Date.now()}`,
      title: newCapsuleTitle.trim(),
      author: 'Mr. & Mrs. Slappy',
      targetUnlockDate: new Date(newCapsuleDate).toISOString(),
      isLocked: true,
      prediction: newCapsulePrediction.trim() || 'Predicting we are even happier and still arguing about the aux cord.',
      secretMessage: newCapsuleSecret.trim(),
    };

    persistCapsules([newCap, ...capsules]);
    setIsAddCapsuleOpen(false);
    setNewCapsuleTitle('');
    setNewCapsulePrediction('');
    setNewCapsuleSecret('');
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#F3EFE6] text-[#141413] py-6 sm:py-10">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-10 space-y-12">
        {/* =========================================================================
            HEADER
            ========================================================================= */}
        <div className="border-b-2 border-[#141413] pb-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[10px] font-mono tracking-widest uppercase px-2.5 py-0.5 rounded-full bg-[#141413] text-[#D9F044] font-bold">
                VOLUME 04 // THE LETTERS
              </span>
              <span className="text-[10px] font-mono text-[#A84735] tracking-widest uppercase font-bold">
                FOR YOUR EYES ONLY
              </span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-[#141413] leading-[0.92]">
              The Letters &amp; Capsules
            </h1>
            <p className="text-sm text-[#33312B] max-w-xl leading-relaxed font-serif italic">
              Sealed notes for rainy days, birthdays, and years ahead.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setIsAddLetterOpen(true)}
              className="px-4 py-2.5 bg-[#141413] hover:bg-[#33312B] text-white text-xs font-mono font-bold flex items-center gap-1.5 pressable cursor-pointer border border-[#141413]"
            >
              <Plus size={13} />
              <span>Seal Letter</span>
            </button>
            <button
              type="button"
              onClick={() => setIsAddCapsuleOpen(true)}
              className="px-4 py-2.5 bg-[#8E3542] hover:bg-[#6c2832] text-white text-xs font-mono font-bold flex items-center gap-1.5 pressable cursor-pointer border border-[#141413]"
            >
              <Clock size={13} />
              <span>Lock Capsule</span>
            </button>
          </div>
        </div>

        {/* =========================================================================
            OPEN WHEN LETTERS GRID
            ========================================================================= */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-[#7D3C46] font-semibold">
                THE SEALED ENVELOPES ({letters.length})
              </div>
              <h2 className="font-display text-2xl font-bold">Open When Collection</h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {letters.map((letter, idx) => {
              const rotation = (idx % 2 === 0 ? -1 : 1) * ((idx % 3) * 0.8 + 0.4);
              const isCracking = crackingLetterId === letter.id;
              return (
                <div
                  key={letter.id}
                  onClick={() => handleOpenLetter(letter)}
                  className="relative border-2 border-[#141413] bg-[#EFE6D5] transition-[transform,box-shadow] duration-300 ease-out cursor-pointer group shadow-[0_14px_30px_-14px_rgba(23,23,20,0.45)] flex flex-col justify-between overflow-hidden"
                  style={{
                    transform: isCracking ? 'scale(1.03) rotate(0deg)' : `rotate(${rotation}deg)`,
                    perspective: '900px',
                  }}
                >
                  {/* Airmail Chevron Stripe Border Top & Bottom */}
                  <div className="h-2 w-full airmail-stripes border-b border-[#171714]" />

                  <div className="p-6 space-y-6 relative flex-1 flex flex-col justify-between">
                    {/* 3D Unfolding Envelope Flap */}
                    <div
                      className="absolute top-0 left-0 right-0 h-20 pointer-events-none border-b border-[#171714]/40 origin-top transition-transform duration-500 ease-out"
                      style={{
                        clipPath: 'polygon(0 0, 50% 100%, 100% 0)',
                        backgroundColor: letter.isOpened ? '#E2D6C0' : '#E7DEC9',
                        transform: isCracking || letter.isOpened ? 'rotateX(-165deg)' : 'rotateX(0deg)',
                      }}
                    />

                    {/* Air Mail Header & Nairobi Ink Postmark */}
                    <div className="flex items-center justify-between text-xs font-mono relative z-10">
                      <div className="flex items-center gap-1.5 text-[9px] uppercase tracking-wider text-[#5C534D] font-bold">
                        <span>{letter.isOpened ? 'UNSEALED' : 'SEALED AIRMAIL'}</span>
                      </div>

                      <div className="flex flex-col items-end">
                        <div className="w-11 h-11 rounded-full border border-dashed border-[#8E3542]/70 flex flex-col items-center justify-center text-[7px] font-mono text-[#8E3542] font-bold -rotate-12 mix-blend-multiply">
                          <span>NAIROBI</span>
                          <span className="border-t border-[#8E3542]/50 w-7 text-center">AIR</span>
                        </div>
                      </div>
                    </div>

                    {/* Wax Seal Medallion with Cracking Shard Transition */}
                    <div className="py-3 flex flex-col items-center justify-center text-center space-y-3 relative z-10">
                      <div
                        className={`w-16 h-16 rounded-full flex items-center justify-center text-white shadow-xl transition-[transform,opacity] duration-300 ease-out border-2 border-white/50 relative ${
                          isCracking
                            ? 'scale-125 opacity-25 rotate-12 ring-4 ring-[#D94C36]'
                            : 'group-hover:scale-110'
                        }`}
                        style={{ backgroundColor: letter.sealColor }}
                      >
                        <div className="absolute inset-1.5 rounded-full border border-white/30 pointer-events-none" />
                        {isCracking && (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-full h-[2px] bg-[#FAF7F2] rotate-45" />
                            <div className="w-full h-[2px] bg-[#FAF7F2] -rotate-45 absolute" />
                          </div>
                        )}
                        {letter.isOpened ? <Unlock size={22} /> : <Mail size={22} />}
                      </div>

                      <h3 className="font-display text-xl font-bold text-[#171714] group-hover:text-[#8E3542] transition-colors max-w-xs leading-snug">
                        &ldquo;{letter.trigger}&rdquo;
                      </h3>
                    </div>

                    {/* Footer */}
                    <div className="pt-3 border-t border-dashed border-[#171714]/30 flex items-center justify-between text-xs font-mono text-[#5C534D] relative z-10">
                      <span className="text-[10px] font-bold">BY {letter.author.toUpperCase()}</span>
                      <span className="font-bold text-[#171714] group-hover:text-[#8E3542] flex items-center gap-1">
                        {letter.isOpened ? 'READ ↗' : 'UNSEAL ↗'}
                      </span>
                    </div>
                  </div>

                  <div className="h-2 w-full airmail-stripes border-t border-[#171714]" />
                </div>
              );
            })}
          </div>
        </div>

        {/* =========================================================================
            TIME CAPSULES (LOCKED PREDICTIONS UNTIL 2030)
            ========================================================================= */}
        <div className="space-y-6 pt-4 border-t border-[#E3D9D0]">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-[#7D3C46] font-semibold">
                TIME CAPSULE VAULT
              </div>
              <h2 className="font-display text-2xl font-bold">Locked Until the Future</h2>
            </div>
            <span className="text-xs font-mono text-[#8A8078]">TIME LOCKED</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {capsules.map((capsule) => {
              const targetTime = new Date(capsule.targetUnlockDate).getTime();
              const diffMs = Math.max(0, targetTime - now);
              const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
              const hours = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
              const minutes = Math.floor((diffMs / (1000 * 60)) % 60);
              const seconds = Math.floor((diffMs / 1000) % 60);

              return (
                <div
                  key={capsule.id}
                  className="p-6 sm:p-8 bg-[#141413] text-[#F3EFE6] border-2 border-[#141413] shadow-xl space-y-6"
                >
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="flex items-center gap-1.5 text-[#D9F944]">
                      <Lock size={12} />
                      <span>VAULT STATUS: SECURELY LOCKED</span>
                    </span>
                    <span className="text-white/50">
                      TARGET: {new Date(capsule.targetUnlockDate).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-display text-2xl font-bold text-white">
                      {capsule.title}
                    </h3>
                    <p className="text-xs text-white/70 italic font-serif">
                      “{capsule.prediction}”
                    </p>
                  </div>

                  {/* Countdown Timer Display */}
                  <div className="grid grid-cols-4 gap-2 text-center font-mono">
                    <div className="p-2 rounded bg-white/10">
                      <div className="text-2xl sm:text-3xl font-bold text-[#D9F944]">{days}</div>
                      <div className="text-[9px] text-white/60">DAYS</div>
                    </div>
                    <div className="p-2 rounded bg-white/10">
                      <div className="text-2xl sm:text-3xl font-bold text-white">{hours}</div>
                      <div className="text-[9px] text-white/60">HOURS</div>
                    </div>
                    <div className="p-2 rounded bg-white/10">
                      <div className="text-2xl sm:text-3xl font-bold text-white">{minutes}</div>
                      <div className="text-[9px] text-white/60">MINS</div>
                    </div>
                    <div className="p-2 rounded bg-white/10">
                      <div className="text-2xl sm:text-3xl font-bold text-white">{seconds}</div>
                      <div className="text-[9px] text-white/60">SECS</div>
                    </div>
                  </div>

                  <div className="text-[11px] font-mono text-white/50 border-t border-white/10 pt-3 flex justify-between">
                    <span>SEALED BY {capsule.author.toUpperCase()}</span>
                    <span>CANNOT BE OPENED EARLY</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* =========================================================================
            READING LETTER MODAL (LINED STATIONERY + HANDWRITTEN MARGIN NOTES)
            ========================================================================= */}
        {readingLetter && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
            onClick={() => setReadingLetter(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="dialog-enter max-w-xl w-full max-h-[90vh] overflow-y-auto lined-stationery border-2 border-[#141413] shadow-[0_30px_80px_rgba(0,0,0,0.65)] pl-14 pr-6 sm:pr-10 py-8 space-y-6 text-[#141413] relative"
            >
              <button
                type="button"
                onClick={() => setReadingLetter(null)}
                className="sticky float-right top-0 p-2 bg-[#171714] text-white hover:bg-[#D94C36] transition-colors cursor-pointer"
                aria-label="Close letter"
              >
                <X size={16} />
              </button>

              <div className="border-b-2 border-[#171714]/30 pb-4 space-y-1">
                <div className="text-[10px] font-mono uppercase tracking-widest text-[#8E3542] font-bold">
                  SANCTUARY STATIONERY · {readingLetter.openedAt || 'UNSEALED'}
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold">
                  {readingLetter.trigger}
                </h3>
                <div className="font-handwriting text-lg text-[#D94C36] -rotate-2 inline-block">
                  ↳ Keep forever — {readingLetter.author}
                </div>
              </div>

              {/* Letter Prose */}
              <div className="font-serif text-base sm:text-lg leading-[28px] text-[#171714] space-y-4">
                <p>{readingLetter.content}</p>
              </div>

              {/* Prescription Callout */}
              <div className="p-4 bg-[#FAF7F2]/90 border border-[#171714] text-xs font-mono text-[#5C534D] space-y-1">
                <div className="font-bold text-[#8E3542] uppercase text-[10px]">
                  PRESCRIPTION FOR THIS MOMENT
                </div>
                <p className="font-sans text-sm text-[#171714]">
                  {readingLetter.prescription}
                </p>
              </div>

              {/* Sound Recommendation */}
              {readingLetter.songTrackId && (
                <div className="pt-2 flex items-center justify-between border-t border-[#171714]/25 text-xs font-mono">
                  <span className="text-[#5C534D]">RECOMMENDED TRACK</span>
                  <button
                    type="button"
                    onClick={() => {
                      onPlayTrack(readingLetter.songTrackId!);
                      setReadingLetter(null);
                    }}
                    className="px-3.5 py-1.5 bg-[#171714] text-[#D9F044] hover:bg-[#8E3542] hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer font-bold"
                  >
                    <Disc3 size={12} className="animate-spin" />
                    <span>PLAY TRACK</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* =========================================================================
            SEAL NEW LETTER MODAL
            ========================================================================= */}
        {isAddLetterOpen && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setIsAddLetterOpen(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-md w-full bg-[#FAF7F2] border-2 border-[#141413] shadow-2xl p-6 sm:p-8 space-y-6 text-[#141413] dialog-enter"
            >
              <div className="flex items-center justify-between border-b border-[#141413]/25 pb-4">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-widest text-[#A84735] font-bold">
                    NEW PRIVATE CORRESPONDENCE
                  </div>
                  <h3 className="font-display text-2xl font-bold">Seal an Open When Letter</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddLetterOpen(false)}
                  className="p-2 border border-[#141413]/20 text-[#827C70] hover:text-[#141413] cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleCreateLetter} className="space-y-4 text-xs font-mono">
                <div className="space-y-1">
                  <label className="text-[#827C70] uppercase text-[10px] font-bold">Open When...</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Open when you’re craving dessert at midnight"
                    value={newTrigger}
                    onChange={(e) => setNewTrigger(e.target.value)}
                    className="w-full px-3 py-2 border border-[#141413]/35 bg-white text-xs focus:outline-none focus:border-[#A84735]"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[#827C70] uppercase text-[10px] font-bold">Your Secret Message</label>
                    <button
                      type="button"
                      disabled={isDraftingWithAI}
                      onClick={async () => {
                        setIsDraftingWithAI(true);
                        try {
                          const r = await fetch('/api/ai/draft-letter', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              trigger: newTrigger || 'Open when you miss me',
                              authorRole: newAuthor === 'From Us to Us' ? identity : newAuthor,
                              recipientRole: partner,
                            }),
                          });
                          const data = await r.json();
                          if (data?.content) setNewContent(data.content);
                          if (data?.prescription && !newPrescription) setNewPrescription(data.prescription);
                        } catch {}
                        setIsDraftingWithAI(false);
                      }}
                      className="flex items-center gap-1 px-2.5 py-1 bg-[#D9F044] text-[#141413] border border-[#141413] text-[10px] font-mono font-bold hover:bg-white pressable cursor-pointer"
                    >
                      <Sparkles size={10} />
                      <span>{isDraftingWithAI ? 'WRITING...' : 'AI MUSE'}</span>
                    </button>
                  </div>
                  <textarea
                    rows={4}
                    required
                    placeholder="Write with all your heart, jokes, or reassurance..."
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    className="w-full px-3 py-2 border border-[#141413]/35 bg-white text-xs focus:outline-none focus:border-[#A84735]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[#827C70] uppercase text-[10px] font-bold">Prescription Action</label>
                  <input
                    type="text"
                    placeholder="e.g. Turn off lights, play track, make hot tea"
                    value={newPrescription}
                    onChange={(e) => setNewPrescription(e.target.value)}
                    className="w-full px-3 py-2 border border-[#141413]/35 bg-white text-xs focus:outline-none focus:border-[#A84735]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[#827C70] uppercase text-[10px] font-bold">Author</label>
                    <select
                      value={newAuthor}
                      onChange={(e) => setNewAuthor(e.target.value as any)}
                      className="w-full px-3 py-2 border border-[#141413]/35 bg-white text-xs focus:outline-none"
                    >
                      <option value="From Us to Us">From Us to Us</option>
                      <option value="Mr. Slappy">Mr. Slappy</option>
                      <option value="Mrs. Slappy">Mrs. Slappy</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[#827C70] uppercase text-[10px] font-bold">Wax Color</label>
                    <div className="flex items-center gap-2 pt-1">
                      {['#7D3C46', '#D9F944', '#958BB6', '#E07A5F', '#26201C'].map((col) => (
                        <button
                          key={col}
                          type="button"
                          onClick={() => setNewSealColor(col)}
                          className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer ${
                            newSealColor === col ? 'scale-125 border-[#141413]' : 'border-white'
                          }`}
                          style={{ backgroundColor: col }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#141413]/25">
                  <button
                    type="button"
                    onClick={() => setIsAddLetterOpen(false)}
                    className="px-4 py-2 border border-[#141413]/30 hover:bg-white text-xs font-mono font-bold cursor-pointer pressable"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#141413] hover:bg-[#8E3542] text-white text-xs font-mono font-bold pressable cursor-pointer"
                  >
                    Seal Wax Stamp
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* =========================================================================
            LOCK NEW TIME CAPSULE MODAL
            ========================================================================= */}
        {isAddCapsuleOpen && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setIsAddCapsuleOpen(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-md w-full bg-[#FAF7F2] border-2 border-[#141413] shadow-2xl p-6 sm:p-8 space-y-6 text-[#141413] dialog-enter"
            >
              <div className="flex items-center justify-between border-b border-[#141413]/25 pb-4">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-widest text-[#A84735] font-bold">
                    TIME CAPSULE PROTOCOL
                  </div>
                  <h3 className="font-display text-2xl font-bold">Lock a Time Capsule</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddCapsuleOpen(false)}
                  className="p-2 border border-[#141413]/20 text-[#827C70] hover:text-[#141413] cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleCreateCapsule} className="space-y-4 text-xs font-mono">
                <div className="space-y-1">
                  <label className="text-[#827C70] uppercase text-[10px] font-bold">Capsule Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Letter to Us on Our 10th Anniversary"
                    value={newCapsuleTitle}
                    onChange={(e) => setNewCapsuleTitle(e.target.value)}
                    className="w-full px-3 py-2 border border-[#141413]/35 bg-white text-xs focus:outline-none focus:border-[#A84735]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[#827C70] uppercase text-[10px] font-bold">Target Unlock Date</label>
                  <input
                    type="date"
                    required
                    value={newCapsuleDate}
                    onChange={(e) => setNewCapsuleDate(e.target.value)}
                    className="w-full px-3 py-2 border border-[#141413]/35 bg-white text-xs focus:outline-none focus:border-[#A84735]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[#827C70] uppercase text-[10px] font-bold">Public Teaser / Prediction</label>
                  <input
                    type="text"
                    placeholder="e.g. Predicting we have a camper van in Italy"
                    value={newCapsulePrediction}
                    onChange={(e) => setNewCapsulePrediction(e.target.value)}
                    className="w-full px-3 py-2 border border-[#141413]/35 bg-white text-xs focus:outline-none focus:border-[#A84735]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[#827C70] uppercase text-[10px] font-bold">Secret Message (Locked Until Date)</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Write message to your future selves..."
                    value={newCapsuleSecret}
                    onChange={(e) => setNewCapsuleSecret(e.target.value)}
                    className="w-full px-3 py-2 border border-[#141413]/35 bg-white text-xs focus:outline-none focus:border-[#A84735]"
                  />
                </div>

                <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#141413]/25">
                  <button
                    type="button"
                    onClick={() => setIsAddCapsuleOpen(false)}
                    className="px-4 py-2 border border-[#141413]/30 hover:bg-white text-xs font-mono font-bold cursor-pointer pressable"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#8E3542] hover:bg-[#6c2832] text-white text-xs font-mono font-bold pressable cursor-pointer"
                  >
                    Lock Capsule
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
