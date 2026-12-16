import React, { useState } from 'react';
import {
  X,
  Gamepad2,
  HelpCircle,
  Flame,
  Shuffle,
  Trophy,
  CheckCircle2,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  PRESET_TRIVIA,
  PRESET_TRUTH_OR_DARE,
  calculateQuizScore,
  TriviaQuestion,
  TruthOrDareItem,
} from '../../utils/gameLogic';
import { audioEngine } from '../../utils/audioEngine';

export interface GamesModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialGameType?: string;
}

export const GamesModal: React.FC<GamesModalProps> = ({
  isOpen,
  onClose,
  initialGameType = 'couple_trivia',
}) => {
  const [activeTab, setActiveTab] = useState<'trivia' | 'truth_dare' | 'roast'>(
    initialGameType === 'truth_or_dare'
      ? 'truth_dare'
      : initialGameType === 'roast_battle'
      ? 'roast'
      : 'trivia'
  );

  // Trivia state
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({});
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [isQuizFinished, setIsQuizFinished] = useState(false);

  // Truth or Dare state
  const [currentTodIndex, setCurrentTodIndex] = useState(0);
  const [todItems] = useState<TruthOrDareItem[]>(PRESET_TRUTH_OR_DARE);

  // Roast Battle state
  const [currentRoast, setCurrentRoast] = useState<string>(
    "John claims he's the master chef of the loft, but we all know who really saves the kitchen whenever garlic enters the equation!"
  );
  const [isGeneratingRoast, setIsGeneratingRoast] = useState(false);

  const currentQuestion: TriviaQuestion = PRESET_TRIVIA[currentQIndex];

  const handleSelectAnswer = (idx: number) => {
    if (isAnswerSubmitted) return;
    setSelectedOption(idx);
    setIsAnswerSubmitted(true);

    const isCorrect = idx === currentQuestion.correctIndex;
    setUserAnswers((prev) => ({ ...prev, [currentQuestion.id]: idx }));

    if (isCorrect) {
      audioEngine.playSfx('pop');
    }
  };

  const handleNextQuestion = () => {
    setSelectedOption(null);
    setIsAnswerSubmitted(false);

    if (currentQIndex + 1 < PRESET_TRIVIA.length) {
      setCurrentQIndex((prev) => prev + 1);
    } else {
      setIsQuizFinished(true);
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
      });
      audioEngine.playSfx('portal');
    }
  };

  const handleResetQuiz = () => {
    setCurrentQIndex(0);
    setUserAnswers({});
    setSelectedOption(null);
    setIsAnswerSubmitted(false);
    setIsQuizFinished(false);
  };

  const handleNextTruthOrDare = () => {
    const nextIdx = (currentTodIndex + 1) % todItems.length;
    setCurrentTodIndex(nextIdx);
    audioEngine.playSfx('pop');
  };

  const handleGenerateRoast = async () => {
    setIsGeneratingRoast(true);
    try {
      const res = await fetch('/api/games/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'roast' }),
      });
      const data = await res.json();
      if (data.result) {
        setCurrentRoast(data.result);
      }
    } catch (err) {
      console.warn('Failed to generate roast:', err);
    } finally {
      setIsGeneratingRoast(false);
    }
  };

  if (!isOpen) return null;

  const currentTod = todItems[currentTodIndex];
  const quizResult = calculateQuizScore(userAnswers, PRESET_TRIVIA);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 clay-backdrop">
      <div className="relative w-full max-w-2xl clay-surface-elevated overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/60 bg-slate-900/40">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 clay-btn-yellow flex items-center justify-center text-slate-950 shrink-0">
              <Gamepad2 size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="type-heading">Couple Arcade Lounge</h2>
                <span className="text-slate-500" aria-hidden="true">·</span>
                <span className="type-kicker text-amber-400">Playful Challenges</span>
              </div>
              <p className="type-meta text-slate-400">Mini-Games · Trivia · Playful Roasts</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 clay-btn-neutral text-slate-400 hover:text-white cursor-pointer"
          >
            <X size={17} />
          </button>
        </div>

        {/* Tab Selection with Tactile Segmented Clay Controls */}
        <div className="flex items-center gap-2 px-6 py-3 border-b border-slate-800 bg-slate-950/40">
          <button
            onClick={() => setActiveTab('trivia')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold cursor-pointer transition-all ${
              activeTab === 'trivia'
                ? 'clay-btn-yellow'
                : 'clay-btn-neutral text-slate-400'
            }`}
          >
            <HelpCircle size={14} />
            <span>Who Knows Who Better?</span>
          </button>

          <button
            onClick={() => setActiveTab('truth_dare')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold cursor-pointer transition-all ${
              activeTab === 'truth_dare'
                ? 'clay-btn-red'
                : 'clay-btn-neutral text-slate-400'
            }`}
          >
            <Shuffle size={14} />
            <span>Truth or Dare</span>
          </button>

          <button
            onClick={() => setActiveTab('roast')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold cursor-pointer transition-all ${
              activeTab === 'roast'
                ? 'clay-btn-blue'
                : 'clay-btn-neutral text-slate-400'
            }`}
          >
            <Flame size={14} />
            <span>AI Roast Battle</span>
          </button>
        </div>

        {/* Tab 1: Couple Trivia */}
        {activeTab === 'trivia' && (
          <div className="p-6 overflow-y-auto space-y-4">
            {!isQuizFinished ? (
              <>
                <div className="flex items-center justify-between type-meta text-slate-400 font-semibold">
                  <span>
                    Question {currentQIndex + 1} of {PRESET_TRIVIA.length}
                  </span>
                  <span className="capitalize font-mono text-amber-400">
                    Category: {currentQuestion.category}
                  </span>
                </div>

                <h3 className="type-heading text-white leading-snug">
                  {currentQuestion.question}
                </h3>

                <div className="space-y-3 pt-2">
                  {currentQuestion.options.map((opt, idx) => {
                    let btnStyle = 'clay-surface hover:border-slate-500/80 text-slate-100';
                    if (isAnswerSubmitted) {
                      if (idx === currentQuestion.correctIndex) {
                        btnStyle = 'clay-btn-blue text-white ring-2 ring-emerald-400';
                      } else if (idx === selectedOption) {
                        btnStyle = 'clay-btn-red text-white';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        onClick={() => handleSelectAnswer(idx)}
                        disabled={isAnswerSubmitted}
                        className={`w-full p-4 text-left type-title font-bold transition-all flex items-center justify-between cursor-pointer ${btnStyle}`}
                      >
                        <span>{opt}</span>
                        {isAnswerSubmitted && idx === currentQuestion.correctIndex && (
                          <CheckCircle2 size={18} className="text-emerald-300 shrink-0 ml-2" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {isAnswerSubmitted && (
                  <div className="p-4 clay-well flex items-center justify-between gap-3 mt-4">
                    <p className="type-body text-slate-200 leading-relaxed">
                      💡 <span className="text-amber-400 font-bold">Inside Story:</span>{' '}
                      {currentQuestion.funFact}
                    </p>
                    <button
                      onClick={handleNextQuestion}
                      className="px-5 py-2.5 clay-btn-yellow font-black text-xs cursor-pointer whitespace-nowrap"
                    >
                      {currentQIndex + 1 < PRESET_TRIVIA.length ? 'Next Question' : 'View Results'}
                    </button>
                  </div>
                )}
              </>
            ) : (
              /* Quiz Finished Summary */
              <div className="text-center py-6 space-y-4">
                <div className="w-16 h-16 rounded-2xl clay-btn-yellow flex items-center justify-center mx-auto shadow-lg">
                  <Trophy size={32} />
                </div>
                <div>
                  <h3 className="type-heading text-white mb-1">Trivia Round Completed!</h3>
                  <p className="type-kicker text-amber-400 font-bold">{quizResult.rating}</p>
                </div>
                <div className="type-display text-white">
                  {quizResult.score} / {quizResult.total} ({quizResult.percentage}%)
                </div>
                <p className="type-body text-slate-400 max-w-md mx-auto leading-relaxed">
                  Whether fully synchronized or playfully chaotic, this universe is exclusively yours.
                </p>
                <button
                  onClick={handleResetQuiz}
                  className="px-6 py-3 clay-btn-yellow font-black text-xs cursor-pointer"
                >
                  Play Again
                </button>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Truth or Dare */}
        {activeTab === 'truth_dare' && (
          <div className="p-8 text-center space-y-6">
            <div className="flex justify-center">
              <span className="type-kicker text-rose-400 font-mono">
                {currentTod.type.toUpperCase()} <span className="text-slate-600">·</span> {currentTod.intensity}
              </span>
            </div>

            <div className="p-8 clay-surface">
              <p className="type-heading text-white leading-relaxed">
                "{currentTod.text}"
              </p>
            </div>

            <button
              onClick={handleNextTruthOrDare}
              className="px-6 py-3.5 clay-btn-red text-xs font-black flex items-center gap-2 mx-auto cursor-pointer"
            >
              <RefreshCw size={15} />
              <span>Draw Next Card</span>
            </button>
          </div>
        )}

        {/* Tab 3: AI Roast Battle */}
        {activeTab === 'roast' && (
          <div className="p-8 text-center space-y-6">
            <div className="flex justify-center">
              <span className="type-kicker text-blue-400 font-mono">
                Pixel's Playful Couple Roast
              </span>
            </div>

            <div className="p-8 clay-surface">
              <p className="type-heading text-slate-100 leading-relaxed font-medium">
                "{currentRoast}"
              </p>
            </div>

            <button
              onClick={handleGenerateRoast}
              disabled={isGeneratingRoast}
              className="px-6 py-3.5 clay-btn-blue disabled:opacity-50 text-xs font-black flex items-center gap-2 mx-auto cursor-pointer"
            >
              <Sparkles size={15} />
              <span>{isGeneratingRoast ? 'Generating roast...' : 'Generate New Roast'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
