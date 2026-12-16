import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Volume2,
  VolumeX,
  Pause,
  Play,
  RotateCcw,
  Trophy,
  CheckCircle2,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { audioEngine } from '../../utils/audioEngine';
import {
  BeatCatcherState,
  HIT_LINE_Y,
  createInitialBeatState,
  stepBeatCatcher,
  triggerLaneHit,
  calculateBeatAccuracy,
} from '../../utils/beatCatcherGame';
import {
  PRESET_TRIVIA,
  PRESET_TRUTH_OR_DARE,
  calculateQuizScore,
  TriviaQuestion,
  TruthOrDareItem,
} from '../../utils/gameLogic';
import { useFirebase } from '../FirebaseProvider';
import { saveGameScoreToFirestore } from '../../firebase';

export type EditorialGameTab = 'beat' | 'trivia' | 'truth_dare' | 'roast';

export interface GamesSectionProps {
  initialTab?: EditorialGameTab;
  autoStartBeat?: boolean;
}

const LANE_KEYS = ['D', 'F', 'J', 'K'] as const;
const LANE_COLORS = ['#7D3C46', '#B07D4F', '#4E6B66', '#8E5A68'] as const;
const LANE_FREQ = [261.63, 329.63, 392.0, 523.25] as const;

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

export const GamesSection: React.FC<GamesSectionProps> = ({
  initialTab = 'beat',
  autoStartBeat = false,
}) => {
  const { user, isSyncActive } = useFirebase();
  const [activeTab, setActiveTab] = useState<EditorialGameTab>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // ==================== BEAT CATCHER STATE ====================
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('slappy_cosmic_beat_best') || 0);
    } catch {
      return 0;
    }
  });
  const [isMuted, setIsMuted] = useState(false);
  const [hudState, setHudState] = useState<BeatCatcherState>(() =>
    createInitialBeatState(bestScore, autoStartBeat)
  );

  const stateRef = useRef<BeatCatcherState>(hudState);
  const particlesRef = useRef<BurstParticle[]>([]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const scoreSubmittedRef = useRef<boolean>(false);

  // Sync document.body.dataset.state whenever Beat Catcher tab is mounted
  useEffect(() => {
    if (activeTab !== 'beat') {
      delete document.body.dataset.state;
      return;
    }
    document.body.dataset.state = hudState.phase;
    return () => {
      delete document.body.dataset.state;
    };
  }, [activeTab, hudState.phase]);

  useEffect(() => {
    if (hudState.bestScore > bestScore) {
      setBestScore(hudState.bestScore);
      try {
        localStorage.setItem('slappy_cosmic_beat_best', String(hudState.bestScore));
      } catch {
        // Ignore storage error
      }
    }

    if (hudState.phase === 'gameover' && !scoreSubmittedRef.current) {
      scoreSubmittedRef.current = true;
      if (isSyncActive && user && hudState.score > 0) {
        void saveGameScoreToFirestore(user.uid, {
          gameId: 'cosmic_beat',
          playerLabel: user.displayName || 'Mr. & Mrs. Slappy',
          score: hudState.score,
          maxCombo: hudState.maxCombo,
          accuracy: calculateBeatAccuracy(hudState.hits, hudState.misses),
        }).catch(() => {});
      }
    }
  }, [hudState, bestScore, isSyncActive, user]);

  const playSynthTone = useCallback(
    (freq: number, type: OscillatorType = 'triangle', dur = 0.14) => {
      if (isMuted) return;
      try {
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioContext();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') void ctx.resume();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(0.14, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + dur);
      } catch {
        // Ignore AudioContext error in headless shells
      }
    },
    [isMuted]
  );

  const spawnBurst = useCallback((lane: 0 | 1 | 2 | 3, color: string) => {
    const canvas = canvasRef.current;
    const width = canvas?.width || 520;
    const height = canvas?.height || 440;
    const laneWidth = width / 4;
    const cx = lane * laneWidth + laneWidth / 2;
    const cy = height * HIT_LINE_Y;
    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI * 2 * i) / 12 + Math.random() * 0.3;
      const speed = 70 + Math.random() * 140;
      particlesRef.current.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.45,
        color,
      });
    }
  }, []);

  const handleStartBeat = useCallback(() => {
    scoreSubmittedRef.current = false;
    particlesRef.current = [];
    const fresh = createInitialBeatState(bestScore, true);
    stateRef.current = fresh;
    setHudState(fresh);
    audioEngine.playSfx('portal');
  }, [bestScore]);

  const handleTogglePause = useCallback(() => {
    setHudState((prev) => {
      if (prev.phase !== 'playing' && prev.phase !== 'paused') return prev;
      const nextPhase: BeatCatcherState['phase'] = prev.phase === 'playing' ? 'paused' : 'playing';
      const updated: BeatCatcherState = { ...prev, phase: nextPhase };
      stateRef.current = updated;
      return updated;
    });
  }, []);

  const handleLaneTrigger = useCallback(
    (lane: 0 | 1 | 2 | 3) => {
      const current = stateRef.current;
      if (current.phase !== 'playing') return;
      const { state: nextState, outcome } = triggerLaneHit(current, lane);
      stateRef.current = nextState;
      setHudState(nextState);

      if (outcome === 'perfect' || outcome === 'good') {
        playSynthTone(LANE_FREQ[lane], 'triangle', 0.14);
        spawnBurst(lane, LANE_COLORS[lane]);
        if (nextState.combo > 0 && nextState.combo % 10 === 0) {
          confetti({ particleCount: 30, spread: 45, origin: { y: 0.6 } });
        }
      } else if (outcome === 'glitch') {
        playSynthTone(95, 'sawtooth', 0.24);
        spawnBurst(lane, '#B91C1C');
      } else {
        playSynthTone(150, 'sine', 0.06);
      }
    },
    [playSynthTone, spawnBurst]
  );

  // Beat Catcher keyboard shortcuts when Beat Catcher tab active
  useEffect(() => {
    if (activeTab !== 'beat') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) return;
      const key = e.key.toUpperCase();
      if (key === 'M') {
        e.preventDefault();
        setIsMuted((prev) => !prev);
        return;
      }
      if (e.key === 'Escape' || key === 'P') {
        if (stateRef.current.phase === 'playing' || stateRef.current.phase === 'paused') {
          e.preventDefault();
          handleTogglePause();
        }
        return;
      }
      if (
        (e.key === ' ' || e.key === 'Enter') &&
        (stateRef.current.phase === 'title' || stateRef.current.phase === 'gameover')
      ) {
        e.preventDefault();
        handleStartBeat();
        return;
      }
      const laneIdx = LANE_KEYS.indexOf(key as (typeof LANE_KEYS)[number]);
      if (laneIdx !== -1) {
        e.preventDefault();
        handleLaneTrigger(laneIdx as 0 | 1 | 2 | 3);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, handleLaneTrigger, handleStartBeat, handleTogglePause]);

  // Fixed-clamped 2D Canvas rAF simulation loop
  useEffect(() => {
    if (activeTab !== 'beat') return;
    let rafId = 0;
    let lastTime = performance.now();
    let syncAccumulator = 0;

    const frame = (now: number) => {
      const rawDt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (stateRef.current.phase === 'playing') {
        const { state: stepped, missedThisTick } = stepBeatCatcher(stateRef.current, rawDt);
        stateRef.current = stepped;
        if (missedThisTick > 0) {
          playSynthTone(110, 'sawtooth', 0.16);
        }
        syncAccumulator += rawDt;
        if (syncAccumulator >= 0.05 || stepped.phase !== 'playing') {
          syncAccumulator = 0;
          setHudState(stepped);
        }
      }

      const alive: BurstParticle[] = [];
      for (const p of particlesRef.current) {
        const nx = p.x + p.vx * rawDt;
        const ny = p.y + p.vy * rawDt;
        const nl = p.life - rawDt;
        if (nl > 0) {
          alive.push({ ...p, x: nx, y: ny, life: nl });
        }
      }
      particlesRef.current = alive;

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        const w = canvas.width;
        const h = canvas.height;
        const st = stateRef.current;

        ctx.save();
        if (st.trauma > 0.01) {
          const shake = st.trauma * 6;
          ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
        }

        // Warm archival espresso stage gradient
        const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
        bgGrad.addColorStop(0, '#1D1815');
        bgGrad.addColorStop(1, '#29211D');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, w, h);

        const laneW = w / 4;
        const hitY = h * HIT_LINE_Y;

        for (let i = 0; i < 4; i++) {
          const flash = st.activeLaneFlash[i];
          if (flash > 0) {
            ctx.fillStyle = LANE_COLORS[i] + Math.round(flash * 60).toString(16).padStart(2, '0');
            ctx.fillRect(i * laneW, 0, laneW, h);
          }

          ctx.strokeStyle = 'rgba(243, 236, 231, 0.1)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(i * laneW, 0);
          ctx.lineTo(i * laneW, h);
          ctx.stroke();

          // Receptor ring
          ctx.strokeStyle = LANE_COLORS[i];
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(i * laneW + laneW / 2, hitY, 19 + flash * 4, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Baseline
        ctx.strokeStyle = 'rgba(250, 247, 242, 0.28)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, hitY);
        ctx.lineTo(w, hitY);
        ctx.stroke();

        // Falling notes
        for (const note of st.notes) {
          const cx = note.lane * laneW + laneW / 2;
          const cy = note.y * h;
          ctx.save();
          if (note.kind === 'glitch') {
            ctx.fillStyle = '#B91C1C';
            ctx.strokeStyle = '#FECACA';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(cx, cy - 15);
            ctx.lineTo(cx + 15, cy);
            ctx.lineTo(cx, cy + 15);
            ctx.lineTo(cx - 15, cy);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          } else {
            ctx.fillStyle = note.kind === 'golden' ? '#D4A359' : LANE_COLORS[note.lane];
            ctx.strokeStyle = '#FAF7F2';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(cx, cy, note.kind === 'golden' ? 16 : 14, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
          ctx.restore();
        }

        // Burst particles
        for (const p of particlesRef.current) {
          ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 0.45));
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.restore();
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [activeTab, playSynthTone]);

  // ==================== COUPLE TRIVIA, TRUTH OR DARE & ROAST ====================
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({});
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [isQuizFinished, setIsQuizFinished] = useState(false);
  const [currentTodIndex, setCurrentTodIndex] = useState(0);
  const [todItems] = useState<TruthOrDareItem[]>(PRESET_TRUTH_OR_DARE);
  const [currentRoast, setCurrentRoast] = useState<string>(
    "Mr. Slappy insists he can handle Level 5 hot pot without sweating, yet two cartons of soy milk mysteriously vanish before the noodles arrive."
  );
  const [isGeneratingRoast, setIsGeneratingRoast] = useState(false);

  const currentQuestion: TriviaQuestion = PRESET_TRIVIA[currentQIndex];
  const quizResult = calculateQuizScore(userAnswers, PRESET_TRIVIA);
  const currentTod = todItems[currentTodIndex];
  const accuracy = calculateBeatAccuracy(hudState.hits, hudState.misses);

  const handleSelectAnswer = (idx: number) => {
    if (isAnswerSubmitted) return;
    setSelectedOption(idx);
    setIsAnswerSubmitted(true);
    setUserAnswers((prev) => ({ ...prev, [currentQuestion.id]: idx }));
    if (idx === currentQuestion.correctIndex) audioEngine.playSfx('pop');
  };

  const handleNextQuestion = () => {
    setSelectedOption(null);
    setIsAnswerSubmitted(false);
    if (currentQIndex + 1 < PRESET_TRIVIA.length) {
      setCurrentQIndex((prev) => prev + 1);
    } else {
      setIsQuizFinished(true);
      confetti({ particleCount: 70, spread: 55, origin: { y: 0.6 } });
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
        setCurrentRoast(String(data.result));
        audioEngine.playSfx('bell');
      }
    } catch {
      // Keep current note
    } finally {
      setIsGeneratingRoast(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-10">
      {/* Header + Segmented Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div className="space-y-2.5">
          <div className="editorial-kicker">05 / Games</div>
          <h1 className="font-display text-3xl sm:text-5xl font-normal tracking-tight text-[#1F1B18]">
            Playful rituals for two.
          </h1>
          <p className="text-sm sm:text-[15px] text-[#5C534D]">
            Vinyl rhythm sessions, honest trivia, truth or dare prompts, and light-hearted roasts.
          </p>
        </div>

        <div className="inline-flex flex-wrap p-1 bg-[#EAE1D8] border border-[#DDD2C7] rounded self-start sm:self-auto shrink-0">
          {(
            [
              { id: 'beat', label: 'Beat Catcher' },
              { id: 'trivia', label: 'Couple Trivia' },
              { id: 'truth_dare', label: 'Truth or Dare' },
              { id: 'roast', label: 'Roast Notes' },
            ] as { id: EditorialGameTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap cursor-pointer transition-colors ${
                activeTab === tab.id
                  ? 'bg-[#FAF7F2] text-[#1F1B18] shadow-xs'
                  : 'text-[#6B615A] hover:text-[#1F1B18]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ===================== TAB 1: BEAT CATCHER ===================== */}
      {activeTab === 'beat' && (
        <div className="editorial-card max-w-2xl mx-auto overflow-hidden">
          {/* Top HUD */}
          <div className="flex items-center justify-between px-5 py-3 border-b border-[#E5DDD5] bg-[#F5EFEA]">
            <div className="flex items-center gap-4 font-mono tabular-nums text-xs">
              <div>
                <span className="text-[#8A8078] mr-1.5">SCORE</span>
                <span className="text-[#1F1B18] font-semibold text-sm">{hudState.score}</span>
              </div>
              <div className="text-[#7D3C46] font-semibold">{hudState.combo}x</div>
              <div className="flex items-center gap-1" aria-label="Vitality">
                {Array.from({ length: hudState.maxVitality }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`w-2.5 h-2.5 rounded-full ${
                      idx < hudState.vitality ? 'bg-[#7D3C46]' : 'bg-[#D8CEC4]'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsMuted((prev) => !prev)}
                aria-label={isMuted ? 'Unmute audio (M)' : 'Mute audio (M)'}
                className="p-1.5 rounded border border-[#D8CEC4] bg-white text-[#5C534D] hover:text-[#1F1B18] cursor-pointer"
                title="Mute (M)"
              >
                {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
              </button>
              {(hudState.phase === 'playing' || hudState.phase === 'paused') && (
                <button
                  type="button"
                  onClick={handleTogglePause}
                  aria-label={hudState.phase === 'paused' ? 'Resume game' : 'Pause game'}
                  className="p-1.5 rounded border border-[#D8CEC4] bg-white text-[#5C534D] hover:text-[#1F1B18] cursor-pointer"
                  title="Pause (P)"
                >
                  {hudState.phase === 'paused' ? <Play size={14} /> : <Pause size={14} />}
                </button>
              )}
            </div>
          </div>

          {/* Isolated Playfield Canvas */}
          <div className="relative w-full aspect-[4/3.4] max-h-[540px] bg-[#1D1815]">
            <canvas ref={canvasRef} width={520} height={440} className="w-full h-full block" />

            {hudState.phase === 'playing' && (
              <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded bg-[#26201C]/85 border border-[#5C534D] text-[11px] font-mono text-[#FAF7F2]">
                {hudState.lastJudgeText}
              </div>
            )}

            {hudState.phase === 'title' && (
              <div className="absolute inset-0 bg-[#1D1815]/94 flex flex-col items-center justify-center p-6 text-center space-y-5">
                <svg width="56" height="56" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                  <circle cx="32" cy="32" r="28" stroke="#FAF7F2" strokeWidth="2.5" fill="#29211D" />
                  <circle cx="32" cy="32" r="14" stroke="#D4A359" strokeWidth="2" />
                  <circle cx="32" cy="32" r="4" fill="#7D3C46" />
                </svg>
                <div className="space-y-1.5">
                  <h2 className="font-display text-2xl text-[#FAF7F2]">Vinyl Beat Catcher</h2>
                  <p className="text-xs text-[#D5CBC2] max-w-xs mx-auto leading-relaxed">
                    Catch falling notes with <span className="font-mono text-[#D4A359]">[D] [F] [J] [K]</span> or tap the keys below. Avoid sharp red glitches.
                  </p>
                </div>
                {bestScore > 0 && (
                  <div className="text-xs font-mono text-[#D4A359] flex items-center gap-1.5">
                    <Trophy size={13} />
                    <span>Best Record: {bestScore} pts</span>
                  </div>
                )}
                <button
                  type="button"
                  data-start="true"
                  onClick={handleStartBeat}
                  className="px-6 py-2.5 rounded bg-[#FAF7F2] hover:bg-white text-[#1F1B18] text-xs font-semibold tracking-wide cursor-pointer transition-transform active:scale-95"
                >
                  Start Session
                </button>
              </div>
            )}

            {hudState.phase === 'paused' && (
              <div className="absolute inset-0 bg-[#1D1815]/85 flex flex-col items-center justify-center p-6 text-center space-y-4">
                <h3 className="font-display text-2xl text-[#FAF7F2]">Paused</h3>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleTogglePause}
                    className="px-5 py-2 rounded bg-[#FAF7F2] text-[#1F1B18] text-xs font-medium cursor-pointer"
                  >
                    Resume
                  </button>
                  <button
                    type="button"
                    onClick={handleStartBeat}
                    className="px-5 py-2 rounded border border-[#7D6E65] text-[#FAF7F2] text-xs font-medium cursor-pointer"
                  >
                    Restart
                  </button>
                </div>
              </div>
            )}

            {hudState.phase === 'gameover' && (
              <div className="absolute inset-0 bg-[#1D1815]/94 flex flex-col items-center justify-center p-6 text-center space-y-4">
                <h3 className="font-display text-2xl text-[#FAF7F2]">Side Complete</h3>
                <div className="grid grid-cols-3 gap-3 w-full max-w-xs font-mono tabular-nums text-xs">
                  <div className="p-2.5 rounded bg-[#29211D] border border-[#4A3F38]">
                    <div className="text-[10px] text-[#A29890]">SCORE</div>
                    <div className="text-sm font-semibold text-[#FAF7F2]">{hudState.score}</div>
                  </div>
                  <div className="p-2.5 rounded bg-[#29211D] border border-[#4A3F38]">
                    <div className="text-[10px] text-[#A29890]">MAX COMBO</div>
                    <div className="text-sm font-semibold text-[#D4A359]">{hudState.maxCombo}x</div>
                  </div>
                  <div className="p-2.5 rounded bg-[#29211D] border border-[#4A3F38]">
                    <div className="text-[10px] text-[#A29890]">ACCURACY</div>
                    <div className="text-sm font-semibold text-[#FAF7F2]">{accuracy}%</div>
                  </div>
                </div>
                <div className="text-xs font-mono text-[#D4A359]">Best: {hudState.bestScore} pts</div>
                <button
                  type="button"
                  onClick={handleStartBeat}
                  className="px-5 py-2.5 rounded bg-[#FAF7F2] hover:bg-white text-[#1F1B18] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw size={13} />
                  <span>Play Again</span>
                </button>
              </div>
            )}
          </div>

          {/* Touch & Mouse Pads */}
          <div className="grid grid-cols-4 gap-2 p-3 bg-[#F5EFEA] border-t border-[#E5DDD5]">
            {LANE_KEYS.map((keyLabel, idx) => (
              <button
                key={keyLabel}
                type="button"
                onMouseDown={() => handleLaneTrigger(idx as 0 | 1 | 2 | 3)}
                onTouchStart={(e) => {
                  e.preventDefault();
                  handleLaneTrigger(idx as 0 | 1 | 2 | 3);
                }}
                className="py-2.5 rounded font-mono text-xs font-semibold border bg-white text-[#1F1B18] active:scale-95 transition-transform cursor-pointer select-none"
                style={{ borderColor: LANE_COLORS[idx] }}
              >
                [{keyLabel}]
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ===================== TAB 2: COUPLE TRIVIA ===================== */}
      {activeTab === 'trivia' && (
        <div className="editorial-card max-w-2xl mx-auto p-6 sm:p-10 space-y-6">
          {!isQuizFinished ? (
            <>
              <div className="flex items-center justify-between text-xs text-[#8A8078] border-b border-[#EAE1D8] pb-3">
                <span>
                  Question {currentQIndex + 1} of {PRESET_TRIVIA.length}
                </span>
                <span className="editorial-kicker text-[#7D3C46]">{currentQuestion.category}</span>
              </div>

              <h2 className="font-display text-2xl text-[#1F1B18] leading-snug">
                {currentQuestion.question}
              </h2>

              <div className="space-y-3">
                {currentQuestion.options.map((opt, idx) => {
                  let cls = 'bg-white border-[#DDD2C7] text-[#1F1B18] hover:border-[#7D3C46]';
                  if (isAnswerSubmitted) {
                    if (idx === currentQuestion.correctIndex) {
                      cls = 'bg-[#F5EFEA] border-[#7D3C46] text-[#1F1B18] font-semibold';
                    } else if (idx === selectedOption) {
                      cls = 'bg-[#FAF0F0] border-[#B91C1C]/40 text-[#7D3C46]';
                    }
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={isAnswerSubmitted}
                      onClick={() => handleSelectAnswer(idx)}
                      className={`w-full p-4 rounded border text-left text-sm flex items-center justify-between transition-colors cursor-pointer ${cls}`}
                    >
                      <span>{opt}</span>
                      {isAnswerSubmitted && idx === currentQuestion.correctIndex && (
                        <CheckCircle2 size={16} className="text-[#7D3C46] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswerSubmitted && (
                <div className="p-4 rounded bg-[#F5EFEA] border border-[#E4DAD1] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs text-[#3B332E]">
                    <span className="font-semibold text-[#7D3C46]">Note: </span>
                    {currentQuestion.funFact}
                  </p>
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="px-4 py-2 rounded bg-[#26201C] text-[#FAF7F2] text-xs font-medium whitespace-nowrap cursor-pointer shrink-0"
                  >
                    {currentQIndex + 1 < PRESET_TRIVIA.length ? 'Next Question' : 'See Summary'}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-6 space-y-4">
              <div className="editorial-kicker text-[#7D3C46]">{quizResult.rating}</div>
              <h2 className="font-display text-3xl text-[#1F1B18]">
                {quizResult.score} / {quizResult.total} ({quizResult.percentage}%)
              </h2>
              <p className="text-sm text-[#5C534D] max-w-md mx-auto">
                Synchronized where it counts and playful everywhere else.
              </p>
              <button
                type="button"
                onClick={handleResetQuiz}
                className="px-5 py-2.5 bg-[#26201C] text-[#FAF7F2] text-xs font-medium rounded cursor-pointer"
              >
                Play Again
              </button>
            </div>
          )}
        </div>
      )}

      {/* ===================== TAB 3: TRUTH OR DARE ===================== */}
      {activeTab === 'truth_dare' && (
        <div className="editorial-card max-w-2xl mx-auto p-8 sm:p-12 text-center space-y-6">
          <div className="editorial-kicker text-[#7D3C46]">
            {currentTod.type} · {currentTod.intensity}
          </div>
          <blockquote className="font-display italic text-2xl sm:text-3xl text-[#1F1B18] leading-relaxed">
            &ldquo;{currentTod.text}&rdquo;
          </blockquote>
          <button
            type="button"
            onClick={() => {
              setCurrentTodIndex((prev) => (prev + 1) % todItems.length);
              audioEngine.playSfx('pop');
            }}
            className="px-5 py-2.5 bg-[#26201C] hover:bg-[#3A312B] text-[#FAF7F2] text-xs font-medium rounded inline-flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw size={13} />
            <span>Draw Another Card</span>
          </button>
        </div>
      )}

      {/* ===================== TAB 4: ROAST NOTES ===================== */}
      {activeTab === 'roast' && (
        <div className="editorial-card max-w-2xl mx-auto p-8 sm:p-12 text-center space-y-6">
          <div className="editorial-kicker text-[#7D3C46]">Pixel&apos;s Teasing Margin Note</div>
          <blockquote className="font-display italic text-2xl text-[#1F1B18] leading-relaxed">
            &ldquo;{currentRoast}&rdquo;
          </blockquote>
          <button
            type="button"
            onClick={handleGenerateRoast}
            disabled={isGeneratingRoast}
            className="px-5 py-2.5 bg-[#7D3C46] hover:bg-[#662F38] disabled:opacity-50 text-white text-xs font-medium rounded inline-flex items-center gap-2 cursor-pointer"
          >
            <Sparkles size={13} />
            <span>{isGeneratingRoast ? 'Writing...' : 'Write Another Roast'}</span>
          </button>
        </div>
      )}
    </div>
  );
};
