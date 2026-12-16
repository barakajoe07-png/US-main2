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

export interface PlaygroundSectionProps {
  onPlayTrack: (trackId: string) => void;
}

export const PlaygroundSection: React.FC<PlaygroundSectionProps> = ({ onPlayTrack }) => {
  const [activeTab, setActiveTab] = useState<'arcade' | 'mood' | 'randomizer'>('arcade');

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
    <div className="min-h-screen bg-[#F7F4EE] text-[#1F1B18] py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* =========================================================================
            HEADER & TAB SWITCHER
            ========================================================================= */}
        <div className="border-b border-[#E3D9D0] pb-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-mono tracking-widest uppercase px-2 py-0.5 rounded bg-[#1F1B18] text-[#F7F4EE]">
                VOLUME 07 // PLAYGROUND
              </span>
              <span className="text-xs font-mono text-[#7D3C46] tracking-widest uppercase font-semibold">
                MINI-APPS &amp; GAMES FOR TWO
              </span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#1F1B18]">
              The Slappy Playground
            </h1>
            <p className="text-sm text-[#5C534D] max-w-xl leading-relaxed">
              Polished little interactive experiences built for the two of you: relationship trivia, quote
              guessing, mood matrix convergence, and the spontaneous decision randomizer.
            </p>
          </div>

          <div className="flex items-center bg-[#EAE1D8]/70 p-1 rounded-lg border border-[#D5C9BE]">
            <button
              type="button"
              onClick={() => setActiveTab('arcade')}
              className={`px-4 py-1.5 rounded text-xs font-mono font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'arcade'
                  ? 'bg-[#1F1B18] text-[#FAF7F2] shadow-sm'
                  : 'text-[#6B615A] hover:text-[#1F1B18]'
              }`}
            >
              <Gamepad2 size={13} />
              <span>Slappy Arcade</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('mood')}
              className={`px-4 py-1.5 rounded text-xs font-mono font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'mood'
                  ? 'bg-[#1F1B18] text-[#FAF7F2] shadow-sm'
                  : 'text-[#6B615A] hover:text-[#1F1B18]'
              }`}
            >
              <Sparkles size={13} />
              <span>Mood of the Day</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('randomizer')}
              className={`px-4 py-1.5 rounded text-xs font-mono font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'randomizer'
                  ? 'bg-[#1F1B18] text-[#FAF7F2] shadow-sm'
                  : 'text-[#6B615A] hover:text-[#1F1B18]'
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
            <div className="flex flex-wrap items-center gap-2 border-b border-[#E3D9D0] pb-4 text-xs font-mono">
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
                  className={`px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    arcadeGame === g.id
                      ? 'bg-[#1F1B18] text-white font-bold'
                      : 'bg-[#FAF7F2] text-[#5C534D] border border-[#D5C9BE] hover:text-[#1F1B18]'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>

            {/* GAME 1: WHO KNOWS WHO BETTER? (COUPLE TRIVIA) */}
            {arcadeGame === 'quiz' && (
              <div className="max-w-2xl mx-auto p-6 sm:p-10 rounded-2xl bg-[#FAF7F2] border border-[#D5C9BE] shadow-xl space-y-6 text-[#1F1B18]">
                {!isQuizFinished ? (
                  <>
                    <div className="flex items-center justify-between text-xs font-mono text-[#8A8078] border-b border-[#EAE1D8] pb-3">
                      <span>QUESTION {quizIndex + 1} OF {QUIZ_QUESTIONS.length}</span>
                      <span className="font-bold text-[#7D3C46]">SCORE: {quizScore}</span>
                    </div>

                    <h3 className="font-display text-2xl sm:text-3xl font-bold leading-snug">
                      {QUIZ_QUESTIONS[quizIndex].question}
                    </h3>

                    <div className="space-y-3 pt-2">
                      {QUIZ_QUESTIONS[quizIndex].options.map((opt, idx) => {
                        const isChosen = selectedOption === idx;
                        const isCorrect = idx === QUIZ_QUESTIONS[quizIndex].correctIndex;
                        let btnStyle = 'bg-white border-[#D5C9BE] text-[#1F1B18] hover:border-[#1F1B18]';

                        if (selectedOption !== null) {
                          if (isCorrect) {
                            btnStyle = 'bg-[#10B981]/15 border-[#10B981] text-[#047857] font-bold';
                          } else if (isChosen) {
                            btnStyle = 'bg-[#EF4444]/15 border-[#EF4444] text-[#B91C1C]';
                          }
                        }

                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleAnswerQuiz(idx)}
                            disabled={selectedOption !== null}
                            className={`w-full text-left p-4 rounded-xl border text-sm font-sans transition-all cursor-pointer flex items-center justify-between ${btnStyle}`}
                          >
                            <span>{opt}</span>
                            {selectedOption !== null && isCorrect && <CheckCircle2 size={16} />}
                          </button>
                        );
                      })}
                    </div>

                    {selectedOption !== null && (
                      <div className="p-4 rounded-xl bg-[#E8E3F5]/60 border border-[#D3CBE5] text-xs font-mono text-[#5C534D] space-y-1">
                        <div className="font-bold text-[#6D6385]">VERDICT &amp; LORE</div>
                        <p>{QUIZ_QUESTIONS[quizIndex].explanation}</p>
                      </div>
                    )}

                    <div className="pt-4 flex justify-end">
                      {selectedOption !== null && (
                        <button
                          type="button"
                          onClick={handleNextQuiz}
                          className="px-6 py-2.5 rounded-lg bg-[#1F1B18] text-white hover:bg-[#7D3C46] text-xs font-mono font-bold transition-colors cursor-pointer"
                        >
                          {quizIndex < QUIZ_QUESTIONS.length - 1 ? 'Next Question →' : 'View Final Verdict'}
                        </button>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="text-center py-6 space-y-6">
                    <div className="w-16 h-16 rounded-full bg-[#D9F944] text-[#1F1B18] mx-auto flex items-center justify-center font-display text-2xl font-bold shadow-lg">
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
                      className="px-6 py-2.5 rounded-lg bg-[#1F1B18] text-white text-xs font-mono font-bold hover:bg-[#7D3C46] transition-colors cursor-pointer"
                    >
                      Play Again
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* GAME 2: WHO SAID THAT? */}
            {arcadeGame === 'who_said' && (
              <div className="max-w-xl mx-auto p-6 sm:p-10 rounded-2xl bg-[#FAF7F2] border border-[#D5C9BE] shadow-xl space-y-6 text-[#1F1B18]">
                <div className="flex items-center justify-between text-xs font-mono text-[#8A8078] border-b border-[#EAE1D8] pb-3">
                  <span>QUOTE ATTRIBUTION // #{wstIndex + 1}</span>
                  <span className="font-bold text-[#7D3C46]">SCORE: {wstScore}</span>
                </div>

                <div className="py-2 text-center space-y-3">
                  <div className="font-serif text-2xl sm:text-3xl font-bold leading-snug">
                    {WHO_SAID_THAT_QUESTIONS[wstIndex].quote}
                  </div>
                  <div className="text-xs font-mono text-[#8A8078] italic">
                    Context: {WHO_SAID_THAT_QUESTIONS[wstIndex].context}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-2">
                  {['Mr. Slappy', 'Mrs. Slappy', 'Both'].map((opt) => {
                    const isChosen = wstAnswered === opt;
                    const isCorrect = opt === WHO_SAID_THAT_QUESTIONS[wstIndex].attributedTo;
                    let style = 'bg-white border-[#D5C9BE] hover:border-[#1F1B18]';

                    if (wstAnswered !== null) {
                      if (isCorrect) style = 'bg-[#10B981]/15 border-[#10B981] text-[#047857] font-bold';
                      else if (isChosen) style = 'bg-[#EF4444]/15 border-[#EF4444] text-[#B91C1C]';
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleAnswerWst(opt)}
                        disabled={wstAnswered !== null}
                        className={`p-3 rounded-xl border text-xs font-mono transition-all cursor-pointer ${style}`}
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
                      className="px-5 py-2 rounded-lg bg-[#1F1B18] text-white text-xs font-mono font-bold hover:bg-[#7D3C46] transition-colors cursor-pointer"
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
                  className="p-8 sm:p-12 rounded-2xl bg-[#1A1817] text-[#FAF7F2] border border-[#332E2A] shadow-2xl space-y-6 cursor-pointer hover:border-[#D9F944] transition-all group min-h-[300px] flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="uppercase text-[#D9F944] font-bold">
                      {activeCard.type} CARD
                    </span>
                    <span className="text-white/50 uppercase">{activeCard.intensity}</span>
                  </div>

                  <div className="my-auto font-display text-2xl sm:text-3xl font-bold leading-snug">
                    {activeCard.text}
                  </div>

                  <div className="text-[10px] font-mono text-white/40 pt-4 border-t border-white/10">
                    CLICK CARD TO DRAW NEXT PROMPT
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleDrawCard}
                  className="px-6 py-2.5 rounded-full bg-[#7D3C46] hover:bg-[#622D35] text-white font-mono text-xs font-bold transition-all shadow-md cursor-pointer"
                >
                  Draw New Card
                </button>
              </div>
            )}

            {/* GAME 4: MEMORY FLIP MATCH */}
            {arcadeGame === 'memory_flip' && (
              <div className="max-w-xl mx-auto space-y-6">
                <div className="flex items-center justify-between text-xs font-mono text-[#8A8078]">
                  <span>MATCH THE COUPLE MOMENTS ({matchedPairs.length}/3)</span>
                  <button
                    type="button"
                    onClick={() => {
                      setFlippedCards([]);
                      setMatchedPairs([]);
                    }}
                    className="text-[#7D3C46] hover:underline cursor-pointer"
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
                        className={`aspect-square rounded-xl overflow-hidden border-2 transition-all cursor-pointer shadow-sm ${
                          isFlipped
                            ? 'border-[#10B981] bg-white'
                            : 'border-[#D5C9BE] bg-[#1F1B18] hover:border-[#D9F944]'
                        }`}
                      >
                        {isFlipped ? (
                          <img src={card.img} alt="memory" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[#D9F944] font-display text-xl font-bold">
                            ✦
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
              <div className="p-6 rounded-2xl bg-[#FAF7F2] border border-[#D5C9BE] shadow-sm space-y-4">
                <div className="flex items-center justify-between text-xs font-mono text-[#8A8078] border-b border-[#EAE1D8] pb-2">
                  <span className="font-bold text-[#1F1B18]">MR. SLAPPY&apos;S MOOD</span>
                  <span>SELECT ONE</span>
                </div>

                <div className="space-y-2">
                  {HIS_MOODS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setHisMood(m.id)}
                      className={`w-full text-left p-3 rounded-xl border text-xs transition-all cursor-pointer flex items-center justify-between ${
                        hisMood === m.id
                          ? 'bg-[#1F1B18] text-white border-[#1F1B18] shadow-sm'
                          : 'bg-white text-[#1F1B18] border-[#D5C9BE] hover:border-[#1F1B18]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{m.emoji}</span>
                        <div>
                          <div className="font-bold font-sans">{m.label}</div>
                          <div className={`text-[10px] ${hisMood === m.id ? 'text-white/70' : 'text-[#8A8078]'}`}>
                            {m.tone}
                          </div>
                        </div>
                      </div>
                      {hisMood === m.id && <CheckCircle2 size={16} className="text-[#D9F944]" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Her Mood Selector */}
              <div className="p-6 rounded-2xl bg-[#FAF7F2] border border-[#D5C9BE] shadow-sm space-y-4">
                <div className="flex items-center justify-between text-xs font-mono text-[#8A8078] border-b border-[#EAE1D8] pb-2">
                  <span className="font-bold text-[#1F1B18]">MRS. SLAPPY&apos;S MOOD</span>
                  <span>SELECT ONE</span>
                </div>

                <div className="space-y-2">
                  {HER_MOODS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setHerMood(m.id)}
                      className={`w-full text-left p-3 rounded-xl border text-xs transition-all cursor-pointer flex items-center justify-between ${
                        herMood === m.id
                          ? 'bg-[#7D3C46] text-white border-[#7D3C46] shadow-sm'
                          : 'bg-white text-[#1F1B18] border-[#D5C9BE] hover:border-[#7D3C46]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{m.emoji}</span>
                        <div>
                          <div className="font-bold font-sans">{m.label}</div>
                          <div className={`text-[10px] ${herMood === m.id ? 'text-white/70' : 'text-[#8A8078]'}`}>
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
                className="px-8 py-3 rounded-full bg-[#D9F944] text-[#1F1B18] font-mono text-sm font-bold hover:bg-[#cbf02e] transition-all shadow-lg cursor-pointer hover:scale-105"
              >
                Reveal Combined Vibe &amp; Recommendation
              </button>
            </div>

            {/* Combined Vibe Result Modal / Card */}
            {isVibeRevealed && (
              <div className="p-8 sm:p-12 rounded-2xl bg-[#1A1817] text-[#FAF7F2] border border-[#332E2A] shadow-2xl space-y-6">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-[#D9F944] uppercase font-bold tracking-widest">
                    VIBE CONVERGENCE REPORT
                  </span>
                  <span className="text-white/50">{combinedVibe.vibeScore}</span>
                </div>

                <div className="space-y-2">
                  <h3 className="font-display text-3xl sm:text-4xl font-bold text-white">
                    {combinedVibe.headline}
                  </h3>
                  <p className="text-sm text-white/80 leading-relaxed font-sans max-w-2xl">
                    {combinedVibe.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-white/10 text-xs font-mono">
                  <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
                    <div className="text-[#D9F944] uppercase text-[10px] flex items-center gap-1.5 font-bold">
                      <Disc3 size={13} className="animate-spin" />
                      <span>RECOMMENDED TRACK</span>
                    </div>
                    <div className="text-sm font-bold text-white">
                      {combinedVibe.recommendedTrack}
                    </div>
                    <button
                      type="button"
                      onClick={() => onPlayTrack('bed_peace_vibe')}
                      className="text-xs text-[#D9F944] hover:underline cursor-pointer"
                    >
                      Play in Background →
                    </button>
                  </div>

                  <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
                    <div className="text-[#E07A5F] uppercase text-[10px] flex items-center gap-1.5 font-bold">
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
              <div className="text-[10px] font-mono uppercase tracking-widest text-[#7D3C46] font-semibold">
                THE SPONTANEITY ENGINE
              </div>
              <h2 className="font-display text-3xl font-bold">The Randomizer</h2>
              <p className="text-xs text-[#5C534D]">
                One button produces a random date idea, song challenge, question, dare, or late-night recipe.
              </p>
            </div>

            {/* Random Card Display */}
            <div className="p-8 sm:p-12 rounded-2xl bg-[#FAF7F2] border-2 border-[#1F1B18] shadow-2xl space-y-6 min-h-[280px] flex flex-col justify-between text-left">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="px-2 py-0.5 rounded bg-[#1F1B18] text-[#D9F944] text-[10px] font-bold">
                  {randomItem.category}
                </span>
                <span className="text-[#8A8078]">{randomItem.vibeTag}</span>
              </div>

              <div className="my-auto space-y-2">
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#1F1B18]">
                  {randomItem.title}
                </h3>
                <p className="text-sm text-[#5C534D] leading-relaxed font-sans">
                  {randomItem.description}
                </p>
              </div>

              <div className="pt-4 border-t border-[#EAE1D8] flex items-center justify-between text-xs font-mono text-[#8A8078]">
                <span>STATUS: WAITING TO BE PERFORMED</span>
                <span>RANDOMIZED // 001</span>
              </div>
            </div>

            {/* Giant Dice Button */}
            <button
              type="button"
              onClick={handleRollRandomizer}
              disabled={isRolling}
              className="px-8 py-4 rounded-full bg-[#1F1B18] hover:bg-[#7D3C46] text-white font-mono text-sm font-bold flex items-center gap-3 mx-auto transition-all shadow-xl cursor-pointer hover:scale-105"
            >
              <Dice5 size={20} className={isRolling ? 'animate-spin' : ''} />
              <span>{isRolling ? 'ROLLING THE DICE...' : 'ROLL THE DICE'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
