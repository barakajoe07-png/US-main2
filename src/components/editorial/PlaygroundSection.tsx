import React, { useState } from 'react';
import {
  Gamepad2,
  Dice5,
  Sparkles,
  Heart,
  RotateCcw,
  CheckCircle2,
  HelpCircle,
  Flame,
  Laugh,
  Disc3,
  Utensils,
  Share2,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  QUIZ_QUESTIONS,
  WHO_SAID_THAT_QUESTIONS,
  TRUTH_OR_DARE_CARDS,
  RANDOMIZER_ITEMS,
  HIS_MOODS,
  HER_MOODS,
  computeCombinedVibe,
  RandomizerItem,
  TruthOrDareCard,
} from '../../utils/slappyArcade';
import { EDITORIAL_PHOTOS } from '../../utils/editorialMedia';
import { useUserIdentity } from '../../context/UserIdentityContext';

export interface PlaygroundSectionProps {
  onPlayTrack: (trackId: string) => void;
}

export const PlaygroundSection: React.FC<PlaygroundSectionProps> = ({ onPlayTrack }) => {
  const { identity } = useUserIdentity();
  const [activeTab, setActiveTab] = useState<'arcade' | 'mood' | 'randomizer'>('arcade');
  const [isAiCardLoading, setIsAiCardLoading] = useState(false);
  const [isAiRandomLoading, setIsAiRandomLoading] = useState(false);
  const [aiRoast, setAiRoast] = useState<string | null>(null);
  const [isRoastLoading, setIsRoastLoading] = useState(false);

  // =========================================================================
  // ARCADE STATE
  // =========================================================================
  const [arcadeGame, setArcadeGame] = useState<'quiz' | 'who_said' | 'truth_dare' | 'memory_flip'>('quiz');

  // Quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isQuizFinished, setIsQuizFinished] = useState(false);

  // Who Said That state
  const [wstIndex, setWstIndex] = useState(0);
  const [wstScore, setWstScore] = useState(0);
  const [wstAnswered, setWstAnswered] = useState<string | null>(null);

  // Truth or Dare state
  const [activeCard, setActiveCard] = useState<TruthOrDareCard>(TRUTH_OR_DARE_CARDS[0]);
  const [isCardFlipped, setIsCardFlipped] = useState(false);

  // Memory Flip Game state
  const flipCards = [
    { id: 'c1', pairId: 'a', img: EDITORIAL_PHOTOS.sundayEmbrace },
    { id: 'c2', pairId: 'b', img: EDITORIAL_PHOTOS.coffeeHands },
    { id: 'c3', pairId: 'c', img: EDITORIAL_PHOTOS.oceanSunset },
    { id: 'c4', pairId: 'a', img: EDITORIAL_PHOTOS.sundayEmbrace },
    { id: 'c5', pairId: 'b', img: EDITORIAL_PHOTOS.coffeeHands },
    { id: 'c6', pairId: 'c', img: EDITORIAL_PHOTOS.oceanSunset },
  ];
  const [flippedCards, setFlippedCards] = useState<string[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);

  // =========================================================================
  // MOOD OF THE DAY STATE
  // =========================================================================
  const [hisMood, setHisMood] = useState('chill');
  const [herMood, setHerMood] = useState('bed_peace');
  const [isVibeRevealed, setIsVibeRevealed] = useState(false);

  // =========================================================================
  // RANDOMIZER STATE
  // =========================================================================
  const [randomItem, setRandomItem] = useState<RandomizerItem>(RANDOMIZER_ITEMS[0]);
  const [isRolling, setIsRolling] = useState(false);

  // Quiz Answer Handler
  const handleAnswerQuiz = (optIdx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(optIdx);
    const q = QUIZ_QUESTIONS[quizIndex];
    if (optIdx === q.correctIndex) {
      setQuizScore((prev) => prev + 1);
      confetti({ particleCount: 20, spread: 40, colors: ['#D9F944', '#1F1B18'] });
    }
  };

  const handleNextQuiz = () => {
    setSelectedOption(null);
    if (quizIndex < QUIZ_QUESTIONS.length - 1) {
      setQuizIndex((prev) => prev + 1);
    } else {
      setIsQuizFinished(true);
      confetti({ particleCount: 50, spread: 70, colors: ['#D9F944', '#7D3C46', '#FAF7F2'] });
    }
  };

  const handleResetQuiz = () => {
    setQuizIndex(0);
    setQuizScore(0);
    setSelectedOption(null);
    setIsQuizFinished(false);
  };

  // Who Said That Handler
  const handleAnswerWst = (guess: string) => {
    if (wstAnswered !== null) return;
    setWstAnswered(guess);
    const q = WHO_SAID_THAT_QUESTIONS[wstIndex];
    if (guess === q.attributedTo) {
      setWstScore((prev) => prev + 1);
      confetti({ particleCount: 20, spread: 40, colors: ['#7D3C46', '#D9F944'] });
    }
  };

  const handleNextWst = () => {
    setWstAnswered(null);
    if (wstIndex < WHO_SAID_THAT_QUESTIONS.length - 1) {
      setWstIndex((prev) => prev + 1);
    } else {
      setWstIndex(0);
    }
  };

  // Truth or Dare draw
  const handleDrawCard = () => {
    setIsCardFlipped(false);
    setTimeout(() => {
      const nextIdx = Math.floor(Math.random() * TRUTH_OR_DARE_CARDS.length);
      setActiveCard(TRUTH_OR_DARE_CARDS[nextIdx]);
      setIsCardFlipped(true);
      confetti({ particleCount: 15, spread: 35 });
    }, 200);
  };

  // Memory card click
  const handleCardClick = (card: { id: string; pairId: string }) => {
    if (flippedCards.length === 2 || flippedCards.includes(card.id) || matchedPairs.includes(card.pairId)) {
      return;
    }
    const newFlipped = [...flippedCards, card.id];
    setFlippedCards(newFlipped);

    if (newFlipped.length === 2) {
      const first = flipCards.find((c) => c.id === newFlipped[0]);
      const second = flipCards.find((c) => c.id === newFlipped[1]);
      if (first && second && first.pairId === second.pairId) {
        setMatchedPairs((prev) => [...prev, first.pairId]);
        setFlippedCards([]);
        confetti({ particleCount: 25, spread: 50 });
      } else {
        setTimeout(() => setFlippedCards([]), 900);
      }
    }
  };

  // Randomizer Roll
  const handleRollRandomizer = () => {
    setIsRolling(true);
    setTimeout(() => {
      const nextIdx = Math.floor(Math.random() * RANDOMIZER_ITEMS.length);
      setRandomItem(RANDOMIZER_ITEMS[nextIdx]);
      setIsRolling(false);
      confetti({ particleCount: 30, spread: 60, colors: ['#D9F944', '#1F1B18'] });
    }, 450);
  };

  // Reveal Mood Vibe
  const handleRevealVibe = () => {
    setIsVibeRevealed(true);
    confetti({ particleCount: 45, spread: 65, colors: ['#7D3C46', '#D9F944', '#958BB6'] });
  };

  const combinedVibe = computeCombinedVibe(hisMood, herMood);

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#F3EFE6] text-[#141413] py-6 sm:py-10">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-10 space-y-10">
        {/* =========================================================================
            HEADER & TAB SWITCHER
            ========================================================================= */}
        <div className="border-b-2 border-[#141413] pb-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[10px] font-mono tracking-widest uppercase px-2.5 py-0.5 rounded-full bg-[#141413] text-[#D9F044] font-bold">
                VOLUME 06 // THE PLAYGROUND
              </span>
              <span className="text-[10px] font-mono text-[#A84735] tracking-widest uppercase font-bold">
                TEAR-OUT ZINE &amp; ARCADE FOR TWO
              </span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-[#141413] leading-[0.92]">
              The Slappy Playground
            </h1>
          </div>

          <div className="flex flex-wrap items-center bg-[#FAF7F2] p-1 border border-[#141413]">
            <button
              type="button"
              onClick={() => setActiveTab('arcade')}
              className={`px-3.5 py-2 text-xs font-mono font-bold flex items-center gap-1.5 pressable cursor-pointer ${
                activeTab === 'arcade'
                  ? 'bg-[#141413] text-[#D9F044]'
                  : 'text-[#4A423D] hover:text-[#141413] hover:bg-[#EFE9DA]'
              }`}
            >
              <Gamepad2 size={13} />
              <span>Slappy Arcade</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('mood')}
              className={`px-3.5 py-2 text-xs font-mono font-bold flex items-center gap-1.5 pressable cursor-pointer ${
                activeTab === 'mood'
                  ? 'bg-[#141413] text-[#D9F044]'
                  : 'text-[#4A423D] hover:text-[#141413] hover:bg-[#EFE9DA]'
              }`}
            >
              <Sparkles size={13} />
              <span>Mood of the Day</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('randomizer')}
              className={`px-3.5 py-2 text-xs font-mono font-bold flex items-center gap-1.5 pressable cursor-pointer ${
                activeTab === 'randomizer'
                  ? 'bg-[#141413] text-[#D9F044]'
                  : 'text-[#4A423D] hover:text-[#141413] hover:bg-[#EFE9DA]'
              }`}
            >
              <Dice5 size={13} />
              <span>The Randomizer</span>
            </button>
          </div>
        </div>

        {/* =========================================================================
            TAB 1: SLAPPY ARCADE
            ========================================================================= */}
        {activeTab === 'arcade' && (
          <div className="space-y-8">
            {/* Game Selector Bar */}
            <div className="flex flex-wrap items-center gap-2 border-b border-[#141413]/25 pb-4 text-xs font-mono">
              {[
                { id: 'quiz', label: 'Who Knows Who Better?' },
                { id: 'who_said', label: 'Who Said That?' },
                { id: 'truth_dare', label: 'Truth or Dare' },
                { id: 'memory_flip', label: 'Memory Flip Match' },
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setArcadeGame(g.id as any)}
                  className={`px-3.5 py-2 border pressable cursor-pointer font-bold ${
                    arcadeGame === g.id
                      ? 'bg-[#141413] text-[#D9F044] border-[#141413]'
                      : 'bg-[#FAF7F2] text-[#33312B] border-[#141413]/35 hover:border-[#141413]'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>

            {/* GAME 1: 90s NEWSPRINT TEAR-OUT QUIZ WITH RED SHARPIE CIRCLE */}
            {arcadeGame === 'quiz' && (
              <div className="max-w-2xl mx-auto p-6 sm:p-10 bg-[#FAF6E8] border-2 border-[#171714] border-dashed shadow-2xl space-y-6 text-[#171714] relative">
                <div className="text-[9px] font-mono uppercase tracking-[0.22em] text-[#D94C36] font-bold">
                  ✂ TEAR OUT &amp; CIRCLE WITH SHARPIE // ISSUE QUIZ
                </div>
                {!isQuizFinished ? (
                  <>
                    <div className="flex items-center justify-between text-xs font-mono text-[#77766f] border-b border-[#171714] pb-3">
                      <span>QUESTION {quizIndex + 1} OF {QUIZ_QUESTIONS.length}</span>
                      <span className="font-bold text-[#D94C36]">SCORE: {quizScore}</span>
                    </div>

                    <h3 className="font-display text-2xl sm:text-3xl font-black leading-snug ink-bleed">
                      {QUIZ_QUESTIONS[quizIndex].question}
                    </h3>

                    <div className="space-y-3 pt-2">
                      {QUIZ_QUESTIONS[quizIndex].options.map((opt, idx) => {
                        const isChosen = selectedOption === idx;
                        const isCorrect = idx === QUIZ_QUESTIONS[quizIndex].correctIndex;
                        let btnStyle = 'bg-white/80 border-[#171714] text-[#171714] hover:bg-[#D9F044]/25';

                        if (selectedOption !== null) {
                          if (isCorrect) {
                            btnStyle = 'bg-[#D9F044]/35 border-[#171714] text-[#171714] font-bold';
                          } else if (isChosen) {
                            btnStyle = 'bg-[#D94C36]/15 border-[#D94C36] text-[#8E3542]';
                          }
                        }

                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleAnswerQuiz(idx)}
                            disabled={selectedOption !== null}
                            className={`relative w-full text-left p-4 border text-sm font-serif pressable cursor-pointer flex items-center justify-between overflow-visible ${btnStyle}`}
                          >
                            <span className="relative z-10 flex items-center gap-3">
                              <span className="font-mono text-xs font-bold border border-[#171714] w-6 h-6 flex items-center justify-center shrink-0">
                                {String.fromCharCode(65 + idx)}
                              </span>
                              <span>{opt}</span>
                            </span>

                            {/* Animated Red Sharpie Circle around Selected Option */}
                            {isChosen && (
                              <svg
                                aria-hidden="true"
                                viewBox="0 0 240 44"
                                preserveAspectRatio="none"
                                className="pointer-events-none absolute -inset-1 w-[calc(100%+8px)] h-[calc(100%+8px)] z-20"
                              >
                                <ellipse
                                  cx="120"
                                  cy="22"
                                  rx="116"
                                  ry="18"
                                  fill="none"
                                  stroke="#D94C36"
                                  strokeWidth="2.8"
                                  strokeLinecap="round"
                                  className="animate-sharpie"
                                />
                              </svg>
                            )}
                            {selectedOption !== null && isCorrect && <CheckCircle2 size={16} className="relative z-10" />}
                          </button>
                        );
                      })}
                    </div>

                    {selectedOption !== null && (
                      <div className="p-4 bg-[#EAE4F8]/70 border border-[#141413] text-xs font-mono text-[#33312B] space-y-1">
                        <div className="font-bold text-[#6D6385]">VERDICT &amp; LORE</div>
                        <p>{QUIZ_QUESTIONS[quizIndex].explanation}</p>
                      </div>
                    )}

                    <div className="pt-4 flex justify-end">
                      {selectedOption !== null && (
                        <button
                          type="button"
                          onClick={handleNextQuiz}
                          className="px-6 py-2.5 bg-[#141413] text-[#D9F044] hover:bg-[#8E3542] hover:text-white border border-[#141413] text-xs font-mono font-bold pressable cursor-pointer"
                        >
                          {quizIndex < QUIZ_QUESTIONS.length - 1 ? 'Next Question →' : 'View Final Verdict'}
                        </button>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="text-center py-6 space-y-6">
                    <div className="w-16 h-16 rounded-full bg-[#D9F044] text-[#141413] border-2 border-[#141413] mx-auto flex items-center justify-center font-display text-2xl font-bold shadow-lg">
                      {quizScore}/{QUIZ_QUESTIONS.length}
                    </div>

                    <div className="space-y-2">
                      <h3 className="font-display text-3xl font-bold">
                        {quizScore >= 3 ? 'Supreme Soulmate Frequency!' : 'Needs An Emergency Burger Date!'}
                      </h3>
                      <p className="text-sm text-[#5C534D] max-w-md mx-auto">
                        {quizScore >= 3
                          ? 'You two know each other down to the exact late-night snack choices and aux cord habits.'
                          : 'A few wrong guesses detected! Punishment: You owe your partner head scratches and ice cream.'}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleResetQuiz}
                      className="px-6 py-2.5 bg-[#141413] text-white text-xs font-mono font-bold hover:bg-[#8E3542] border border-[#141413] pressable cursor-pointer"
                    >
                      Play Again
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* GAME 2: WHO SAID THAT? */}
            {arcadeGame === 'who_said' && (
              <div className="max-w-xl mx-auto p-6 sm:p-10 bg-[#FAF7F2] border-2 border-[#141413] shadow-xl space-y-6 text-[#141413]">
                <div className="flex items-center justify-between text-xs font-mono text-[#827C70] border-b border-[#141413]/25 pb-3">
                  <span>QUOTE ATTRIBUTION // #{wstIndex + 1}</span>
                  <span className="font-bold text-[#A84735]">SCORE: {wstScore}</span>
                </div>

                <div className="py-2 text-center space-y-3">
                  <div className="font-serif text-2xl sm:text-3xl font-bold leading-snug">
                    {WHO_SAID_THAT_QUESTIONS[wstIndex].quote}
                  </div>
                  <div className="text-xs font-mono text-[#827C70] italic">
                    Context: {WHO_SAID_THAT_QUESTIONS[wstIndex].context}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-2">
                  {['Mr. Slappy', 'Mrs. Slappy', 'Both'].map((opt) => {
                    const isChosen = wstAnswered === opt;
                    const isCorrect = opt === WHO_SAID_THAT_QUESTIONS[wstIndex].attributedTo;
                    let style = 'bg-white border-[#141413]/35 hover:border-[#141413]';

                    if (wstAnswered !== null) {
                      if (isCorrect) style = 'bg-[#D9F044]/40 border-[#141413] text-[#141413] font-bold';
                      else if (isChosen) style = 'bg-[#D94C36]/15 border-[#D94C36] text-[#B91C1C]';
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleAnswerWst(opt)}
                        disabled={wstAnswered !== null}
                        className={`p-3 border text-xs font-mono pressable cursor-pointer ${style}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {wstAnswered !== null && (
                  <div className="pt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={handleNextWst}
                      className="px-5 py-2.5 bg-[#141413] text-white text-xs font-mono font-bold hover:bg-[#8E3542] border border-[#141413] pressable cursor-pointer"
                    >
                      Next Quote →
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* GAME 3: TRUTH OR DARE */}
            {arcadeGame === 'truth_dare' && (
              <div className="max-w-md mx-auto text-center space-y-6">
                <div
                  onClick={handleDrawCard}
                  className="p-8 sm:p-12 bg-[#141413] text-[#F3EFE6] border-2 border-[#141413] shadow-2xl space-y-6 cursor-pointer hover:border-[#D9F044] pressable group min-h-[300px] flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="uppercase text-[#D9F044] font-bold">
                      {activeCard.type} CARD
                    </span>
                    <span className="text-white/55 uppercase">{activeCard.intensity}</span>
                  </div>

                  <div className="my-auto font-display text-2xl sm:text-3xl font-bold leading-snug">
                    {activeCard.text}
                  </div>

                  <div className="pt-4 border-t border-white/15 text-[10px] font-mono text-white/45 uppercase tracking-widest">
                    SLAPPY ARCADE
                  </div>
                </div>

                <div className="flex items-center justify-center gap-3 flex-wrap">
                  <button
                    type="button"
                    onClick={handleDrawCard}
                    className="px-5 py-2.5 rounded-full bg-[#141413] hover:bg-[#33312B] text-white font-mono text-xs font-bold pressable shadow-md cursor-pointer"
                  >
                    Draw Card
                  </button>
                  <button
                    type="button"
                    disabled={isAiCardLoading}
                    onClick={async () => {
                      setIsAiCardLoading(true);
                      try {
                        const r = await fetch('/api/games/generate', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ type: 'truth_dare', userRole: identity }),
                        });
                        const data = await r.json();
                        const parsed = typeof data.result === 'string' ? JSON.parse(data.result) : data.result;
                        if (parsed?.text) {
                          setActiveCard({
                            id: `ai_${Date.now()}`,
                            type: String(parsed.type).toLowerCase() === 'truth' ? 'truth' : 'dare',
                            text: parsed.text,
                            intensity: parsed.intensity || 'spicy',
                          });
                          confetti({ particleCount: 25, spread: 50, colors: ['#D9F944', '#8E3542'] });
                        }
                      } catch {}
                      setIsAiCardLoading(false);
                    }}
                    className="px-5 py-2.5 rounded-full bg-[#D9F044] hover:bg-white text-[#141413] border border-[#141413] font-mono text-xs font-bold pressable shadow-md cursor-pointer flex items-center gap-1.5"
                  >
                    <Sparkles size={13} />
                    <span>{isAiCardLoading ? 'CONJURING...' : 'AI TRUTH OR DARE'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={isRoastLoading}
                    onClick={async () => {
                      setIsRoastLoading(true);
                      try {
                        const r = await fetch('/api/games/generate', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ type: 'roast', userRole: identity }),
                        });
                        const data = await r.json();
                        if (data.result) setAiRoast(String(data.result));
                      } catch {}
                      setIsRoastLoading(false);
                    }}
                    className="px-5 py-2.5 rounded-full bg-[#8E3542] hover:bg-[#6c2832] text-white font-mono text-xs font-bold pressable shadow-md cursor-pointer flex items-center gap-1.5"
                  >
                    <Flame size={13} />
                    <span>{isRoastLoading ? '...' : 'AI ROAST'}</span>
                  </button>
                </div>

                {aiRoast && (
                  <div className="p-4 bg-[#FAF7F2] border border-[#141413] text-sm font-serif italic text-[#141413] shadow-sm">
                    &ldquo;{aiRoast}&rdquo;
                  </div>
                )}
              </div>
            )}

            {/* GAME 4: MEMORY FLIP MATCH */}
            {arcadeGame === 'memory_flip' && (
              <div className="max-w-xl mx-auto space-y-6">
                <div className="flex items-center justify-between text-xs font-mono text-[#827C70]">
                  <span>MATCH THE COUPLE MOMENTS ({matchedPairs.length}/3)</span>
                  <button
                    type="button"
                    onClick={() => {
                      setFlippedCards([]);
                      setMatchedPairs([]);
                    }}
                    className="text-[#A84735] font-bold hover:underline cursor-pointer"
                  >
                    Reset Grid
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  {flipCards.map((card) => {
                    const isFlipped = flippedCards.includes(card.id) || matchedPairs.includes(card.pairId);
                    return (
                      <div
                        key={card.id}
                        onClick={() => handleCardClick(card)}
                        className={`aspect-square overflow-hidden border-2 pressable cursor-pointer shadow-sm ${
                          isFlipped
                            ? 'border-[#2E6648] bg-white'
                            : 'border-[#141413] bg-[#141413] hover:border-[#D9F044]'
                        }`}
                      >
                        {isFlipped ? (
                          <img src={card.img} alt="memory" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[#D9F044]">
                            <Sparkles size={20} />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            TAB 2: MOOD OF THE DAY (INDEPENDENT SELECTION & COMBINED VIBE)
            ========================================================================= */}
        {activeTab === 'mood' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* His Mood Selector */}
              <div className="p-6 bg-[#FAF7F2] border-2 border-[#141413] shadow-sm space-y-4">
                <div className="flex items-center justify-between text-xs font-mono text-[#827C70] border-b border-[#141413]/20 pb-2">
                  <span className="font-bold text-[#141413]">MR. SLAPPY&apos;S MOOD</span>
                </div>

                <div className="space-y-2">
                  {HIS_MOODS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setHisMood(m.id)}
                      className={`w-full text-left p-3 border text-xs pressable cursor-pointer flex items-center justify-between ${
                        hisMood === m.id
                          ? 'bg-[#141413] text-white border-[#141413]'
                          : 'bg-white text-[#141413] border-[#141413]/25 hover:border-[#141413]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{m.emoji}</span>
                        <div>
                          <div className="font-bold font-sans">{m.label}</div>
                          <div className={`text-[10px] ${hisMood === m.id ? 'text-white/70' : 'text-[#827C70]'}`}>
                            {m.tone}
                          </div>
                        </div>
                      </div>
                      {hisMood === m.id && <CheckCircle2 size={16} className="text-[#D9F044]" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Her Mood Selector */}
              <div className="p-6 bg-[#FAF7F2] border-2 border-[#141413] shadow-sm space-y-4">
                <div className="flex items-center justify-between text-xs font-mono text-[#827C70] border-b border-[#141413]/20 pb-2">
                  <span className="font-bold text-[#141413]">MRS. SLAPPY&apos;S MOOD</span>
                </div>

                <div className="space-y-2">
                  {HER_MOODS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setHerMood(m.id)}
                      className={`w-full text-left p-3 border text-xs pressable cursor-pointer flex items-center justify-between ${
                        herMood === m.id
                          ? 'bg-[#8E3542] text-white border-[#8E3542]'
                          : 'bg-white text-[#141413] border-[#141413]/25 hover:border-[#8E3542]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{m.emoji}</span>
                        <div>
                          <div className="font-bold font-sans">{m.label}</div>
                          <div className={`text-[10px] ${herMood === m.id ? 'text-white/70' : 'text-[#827C70]'}`}>
                            {m.tone}
                          </div>
                        </div>
                      </div>
                      {herMood === m.id && <CheckCircle2 size={16} className="text-white" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Reveal Combined Vibe Button */}
            <div className="text-center pt-2">
              <button
                type="button"
                onClick={handleRevealVibe}
                className="px-8 py-3 rounded-full bg-[#D9F044] text-[#141413] border border-[#141413] font-mono text-sm font-bold hover:bg-white pressable shadow-lg cursor-pointer"
              >
                Reveal Combined Vibe &amp; Recommendation
              </button>
            </div>

            {/* Combined Vibe Result Card */}
            {isVibeRevealed && (
              <div className="p-8 sm:p-12 bg-[#141413] text-[#F3EFE6] border-2 border-[#141413] shadow-2xl space-y-6 dialog-enter">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-[#D9F044] uppercase font-bold tracking-widest">
                    VIBE CONVERGENCE REPORT
                  </span>
                  <span className="text-white/55">{combinedVibe.vibeScore}</span>
                </div>

                <div className="space-y-2">
                  <h3 className="font-display text-3xl sm:text-4xl font-bold text-white">
                    {combinedVibe.headline}
                  </h3>
                  <p className="text-sm text-white/80 leading-relaxed font-serif italic max-w-2xl">
                    {combinedVibe.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-white/15 text-xs font-mono">
                  <div className="p-4 bg-[#1D1C19] border border-white/15 space-y-2">
                    <div className="text-[#D9F044] uppercase text-[10px] flex items-center gap-1.5 font-bold">
                      <Disc3 size={13} className="animate-spin" />
                      <span>RECOMMENDED TRACK</span>
                    </div>
                    <div className="text-sm font-bold text-white">
                      {combinedVibe.recommendedTrack}
                    </div>
                    <button
                      type="button"
                      onClick={() => onPlayTrack('bed_peace_vibe')}
                      className="text-xs text-[#D9F044] hover:underline cursor-pointer"
                    >
                      Play in Background →
                    </button>
                  </div>

                  <div className="p-4 bg-[#1D1C19] border border-white/15 space-y-2">
                    <div className="text-[#D94C36] uppercase text-[10px] flex items-center gap-1.5 font-bold">
                      <Utensils size={13} />
                      <span>DINNER / MUNCHIES PLAN</span>
                    </div>
                    <div className="text-sm font-bold text-white">
                      {combinedVibe.dinnerIdea}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            TAB 3: THE RANDOMIZER ("ROLL THE DICE")
            ========================================================================= */}
        {activeTab === 'randomizer' && (
          <div className="max-w-xl mx-auto text-center space-y-8">
            <div className="space-y-2">
              <div className="text-[10px] font-mono uppercase tracking-widest text-[#A84735] font-bold">
                SPONTANEITY ENGINE
              </div>
              <h2 className="font-display text-3xl font-bold">The Randomizer</h2>
            </div>

            {/* Random Card Display */}
            <div className="p-8 sm:p-12 bg-[#FAF7F2] border-2 border-[#141413] shadow-2xl space-y-6 min-h-[280px] flex flex-col justify-between text-left">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="px-2 py-0.5 bg-[#141413] text-[#D9F044] text-[10px] font-bold">
                  {randomItem.category}
                </span>
                <span className="text-[#827C70]">{randomItem.vibeTag}</span>
              </div>

              <div className="my-auto space-y-2">
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#141413]">
                  {randomItem.title}
                </h3>
                <p className="text-sm text-[#33312B] leading-relaxed font-serif italic">
                  {randomItem.description}
                </p>
              </div>

              <div className="pt-4 border-t border-dashed border-[#141413]/30 flex items-center justify-between text-xs font-mono text-[#827C70]">
                <span>STATUS: WAITING TO BE PERFORMED</span>
                <span>RANDOMIZED // 001</span>
              </div>
            </div>

            {/* Giant Dice & AI Surprise Buttons */}
            <div className="flex items-center justify-center gap-3 flex-wrap">
              <button
                type="button"
                onClick={handleRollRandomizer}
                disabled={isRolling}
                className="px-7 py-3.5 rounded-full bg-[#141413] hover:bg-[#8E3542] text-white font-mono text-sm font-bold flex items-center gap-2.5 pressable shadow-xl cursor-pointer"
              >
                <Dice5 size={18} className={isRolling ? 'animate-spin' : ''} />
                <span>{isRolling ? 'ROLLING...' : 'ROLL THE DICE'}</span>
              </button>

              <button
                type="button"
                disabled={isAiRandomLoading}
                onClick={async () => {
                  setIsAiRandomLoading(true);
                  try {
                    const r = await fetch('/api/games/generate', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ type: 'randomizer', userRole: identity }),
                    });
                    const data = await r.json();
                    const parsed = typeof data.result === 'string' ? JSON.parse(data.result) : data.result;
                    if (parsed?.title) {
                      setRandomItem({
                        id: `ai_rand_${Date.now()}`,
                        category: parsed.category || 'AI IDEA',
                        title: parsed.title,
                        description: parsed.description || '',
                        vibeTag: parsed.vibeTag || 'SPONTANEOUS',
                      });
                      confetti({ particleCount: 30, spread: 60, colors: ['#D9F944', '#8E3542'] });
                    }
                  } catch {}
                  setIsAiRandomLoading(false);
                }}
                className="px-7 py-3.5 rounded-full bg-[#D9F044] hover:bg-white text-[#141413] border border-[#141413] font-mono text-sm font-bold flex items-center gap-2 pressable shadow-xl cursor-pointer"
              >
                <Sparkles size={18} />
                <span>{isAiRandomLoading ? 'THINKING...' : 'AI SURPRISE'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
