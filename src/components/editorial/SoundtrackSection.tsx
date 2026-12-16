import React, { useState, useEffect, useRef } from 'react';
import { Disc3, Play, Pause, Volume2, Sliders } from 'lucide-react';
import { audioEngine, TrackInfo } from '../../utils/audioEngine';
import { NANO_BANANA_ART } from '../../utils/editorialMedia';
import { WebGLHalftoneImage } from './WebGLHalftoneImage';
import { ScotchTape, RubberStamp } from './PrintPrimitives';

export interface SoundtrackSectionProps {
  currentTrack: TrackInfo;
  isPlayingMusic: boolean;
  onToggleMusic: () => void;
  onSelectTrack: (trackId: string) => void;
}

interface VinylRecord extends TrackInfo {
  catalogNumber: string;
  rpm: number;
  coverImage: string;
  story: string;
  dedicatedTo: string;
  moodTag: string;
  hypeSticker: string;
  hypeColor: string;
  priceTag: string;
  scrawlNote: string;
  accentColor: string;
  tracklist: string[];
  tiltDeg: number;
}

const VINYL_CATALOG: VinylRecord[] = [
  {
    id: 'bed_peace_vibe',
    title: 'Bed Peace & Sweet Herbs',
    genre: 'Soulful Chill R&B',
    tempoBpm: 72,
    description: 'Silky warm electric piano, acoustic guitar harmonics, and smooth 9th chords.',
    catalogNumber: 'SLP-001',
    rpm: 33,
    coverImage: NANO_BANANA_ART.soundBedPeace,
    story:
      'Sunday mornings when neither of us plans on standing up before 1:00 PM. Soft rain outside, tea on the nightstand, and birthday flowers on the table.',
    dedicatedTo: 'Sacred Duvet Mornings',
    moodTag: 'BED PEACE',
    hypeSticker: 'EXCLUSIVE RED VINYL!',
    hypeColor: '#B52D28',
    priceTag: '$0.00 / PRICELESS',
    scrawlNote: 'HEAVY ROTATION',
    accentColor: '#8E3542',
    tracklist: ['A1. Linen Light', 'A2. Birthday Blooms', 'B1. Sweet Tea Duvet'],
    tiltDeg: -1.1,
  },
  {
    id: 'lofi_pulse',
    title: 'Midnight Lo-fi Pulse',
    genre: 'Lo-Fi Chillhop',
    tempoBpm: 78,
    description: 'Warm electric piano chords, gentle vinyl hum, and sub-bass.',
    catalogNumber: 'SLP-002',
    rpm: 33,
    coverImage: NANO_BANANA_ART.soundMidnightLofi,
    story:
      'Late-night kitchen cookie heist. Sitting on the floor at 2:15 AM laughing quietly so we wouldn’t wake the neighbors.',
    dedicatedTo: 'Late Night Fridge Lights',
    moodTag: '2:00 AM MUNCHIES',
    hypeSticker: '180G NIGHT PRESSING',
    hypeColor: '#141413',
    priceTag: 'NOT FOR SALE',
    scrawlNote: 'BAYSIDE CHILLING',
    accentColor: '#141413',
    tracklist: ['A1. Kitchen Floor', 'A2. Soy Milk Peace', 'B1. Neon Ceiling'],
    tiltDeg: 0.9,
  },
  {
    id: 'sunset_balcony',
    title: 'Sunset Balcony Stargaze',
    genre: 'Ambient Dreamscape',
    tempoBpm: 60,
    description: 'Lush atmospheric pads, shimmering chimes, and tranquil resonance.',
    catalogNumber: 'SLP-003',
    rpm: 45,
    coverImage: NANO_BANANA_ART.soundStargaze,
    story:
      'Blankets piled three layers high, portable synth playing ambient drones, watching shooting stars streak across the evening sky.',
    dedicatedTo: 'Desert Horizon',
    moodTag: 'SANCTUARY',
    hypeSticker: 'LIMITED ACID INSERT',
    hypeColor: '#A84735',
    priceTag: '2 HUGS · NBO',
    scrawlNote: 'SIDE B GEM',
    accentColor: '#A84735',
    tracklist: ['A1. Canyon Dusk', 'A2. Horizon Drift', 'B1. Constellation'],
    tiltDeg: -0.7,
  },
  {
    id: 'chaos_groove',
    title: 'Quantum Chaos Funk',
    genre: 'Glitch Electro',
    tempoBpm: 110,
    description: 'Bouncy syncopated rhythms, playful sweeps, and cosmic FX.',
    catalogNumber: 'SLP-004',
    rpm: 45,
    coverImage: NANO_BANANA_ART.soundChaosFunk,
    story:
      'Played whenever Mrs. Slappy enters zoomies mode or wins another debate with zero supporting evidence.',
    dedicatedTo: '99.8% Uncontested',
    moodTag: 'CHAOS & ZOOMIES',
    hypeSticker: 'ZINE FAN CLUB #04',
    hypeColor: '#B52D28',
    priceTag: '$0.00 / PRICELESS',
    scrawlNote: 'LOUD AT 2AM',
    accentColor: '#B52D28',
    tracklist: ['A1. Zero Evidence', 'A2. Auxiliary Law', 'B1. Hoodie Claim'],
    tiltDeg: 1.2,
  },
  {
    id: 'cyber_rave',
    title: 'Cyberpunk Nightclub Rave',
    genre: 'Synthwave / Techno',
    tempoBpm: 124,
    description: 'Driving bassline, neon laser synth arpeggios, and party kick drums.',
    catalogNumber: 'SLP-005',
    rpm: 45,
    coverImage: NANO_BANANA_ART.soundCyberRave,
    story:
      'Sprinting through rainstorms jumping puddles and ending up under a warm diner awning eating hot truffle burgers.',
    dedicatedTo: 'Rainstorm Burger Sprints',
    moodTag: 'NIGHT DRIVE',
    hypeSticker: 'ACID LIME TEST PRESS',
    hypeColor: '#2E6648',
    priceTag: 'ONE FRIES TAX',
    scrawlNote: 'TRUFFLE SPRINT MIX',
    accentColor: '#A84735',
    tracklist: ['A1. 5th Ave Rain', 'A2. Diner Awning', 'B1. Midnight Burger'],
    tiltDeg: -1.0,
  },
];

export const SoundtrackSection: React.FC<SoundtrackSectionProps> = ({
  currentTrack,
  isPlayingMusic,
  onToggleMusic,
  onSelectTrack,
}) => {
  const [selectedRecord, setSelectedRecord] = useState<VinylRecord>(
    VINYL_CATALOG.find((v) => v.id === currentTrack.id) || VINYL_CATALOG[0]
  );

  // Interactive Physics-Driven Turntable Platter (Ref-based transform -> zero 60fps React re-renders)
  const platterRef = useRef<HTMLDivElement>(null);
  const discElRef = useRef<HTMLDivElement>(null);
  const platterDegRef = useRef(0);
  const [isDraggingDisc, setIsDraggingDisc] = useState(false);
  const [volumePct, setVolumePct] = useState(() => Math.round(audioEngine.getVolume() * 100));
  const [pitchValue, setPitchValue] = useState(1.0);
  const [scratchPitchLabel, setScratchPitchLabel] = useState<string>('1.00x');
  const [rpmOverride, setRpmOverride] = useState<33 | 45 | null>(null);
  const prevPointerAngleRef = useRef<number | null>(null);

  useEffect(() => {
    const match = VINYL_CATALOG.find((v) => v.id === currentTrack.id);
    if (match) {
      setSelectedRecord(match);
      setRpmOverride(null);
    }
  }, [currentTrack.id]);

  const effectiveRpm = rpmOverride ?? (selectedRecord.rpm as 33 | 45);
  const displayedBpm = Math.round(selectedRecord.tempoBpm * pitchValue);

  // Continuous motor spin writing directly to DOM transform (off React render cycle)
  useEffect(() => {
    if (!isPlayingMusic || isDraggingDisc) return;
    let rafId = 0;
    let lastTime = performance.now();
    const baseDegPerSec = effectiveRpm === 45 ? 115 : 85;

    const tick = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      platterDegRef.current = (platterDegRef.current + baseDegPerSec * pitchValue * dt) % 360000;
      if (discElRef.current) {
        discElRef.current.style.transform = `rotate(${platterDegRef.current}deg)`;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlayingMusic, isDraggingDisc, effectiveRpm, pitchValue]);

  const computePointerAngle = (clientX: number, clientY: number) => {
    if (!platterRef.current) return 0;
    const rect = platterRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  };

  const handleDiscPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDraggingDisc(true);
    prevPointerAngleRef.current = computePointerAngle(e.clientX, e.clientY);
  };

  const handleDiscPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingDisc || prevPointerAngleRef.current === null) return;
    const angle = computePointerAngle(e.clientX, e.clientY);
    let delta = angle - prevPointerAngleRef.current;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    prevPointerAngleRef.current = angle;

    platterDegRef.current += delta;
    if (discElRef.current) {
      discElRef.current.style.transform = `rotate(${platterDegRef.current}deg)`;
    }
    audioEngine.scratchTurntable(delta);
    const pitchEst = Math.max(0.65, Math.min(1.45, pitchValue + delta * 0.018));
    setScratchPitchLabel(`${pitchEst.toFixed(2)}x`);
  };

  const handleDiscPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingDisc) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    setIsDraggingDisc(false);
    prevPointerAngleRef.current = null;
    audioEngine.releaseTurntableScratch();
    audioEngine.setPitchFactor(pitchValue);
    setScratchPitchLabel(`${pitchValue.toFixed(2)}x`);
  };

  const handleVolumeChange = (nextPct: number) => {
    setVolumePct(nextPct);
    audioEngine.setVolume(nextPct / 100);
  };

  const handlePitchSlider = (nextPitch: number) => {
    setPitchValue(nextPitch);
    audioEngine.setPitchFactor(nextPitch);
    setScratchPitchLabel(`${nextPitch.toFixed(2)}x`);
  };

  const handleRecordClick = (record: VinylRecord) => {
    setSelectedRecord(record);
    setRpmOverride(null);
    onSelectTrack(record.id);
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#F3EFE6] text-[#141413] py-6 sm:py-10 relative">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-10 space-y-12 relative">
        {/* SECTION FANZINE MASTHEAD + REGISTRATION EPHEMERA */}
        <div className="border-b-2 border-[#141413] pb-5 flex flex-col md:flex-row md:items-end justify-between gap-4 relative">
          <div className="space-y-2 relative">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-[10px] font-mono tracking-widest uppercase px-2.5 py-0.5 rounded-full bg-[#141413] text-[#D9F044] font-bold">
                VOLUME 02 // THE SOUND
              </span>
              <span className="text-[10px] font-mono text-[#B52D28] tracking-widest uppercase font-bold border border-[#B52D28]/40 px-2 py-0.5 bg-[#FAF7F2]">
                + ANALOG CRATE &amp; ZINE +
              </span>
            </div>
            <div className="relative">
              <div
                aria-hidden="true"
                className="hidden sm:block pointer-events-none select-none font-display text-7xl font-black uppercase editorial-stroke-dark absolute -top-4 left-2"
              >
                02 VINYL
              </div>
              <h1 className="relative font-display text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-[#141413] leading-[0.92]">
                The Soundtrack <span className="italic font-normal text-[#A84735]">Archive</span>
              </h1>
            </div>
            <p className="text-sm text-[#33312B] max-w-xl font-serif italic">
              12-inch cardboard pressings, scratched liner booklets, and direct-drive midnight sessions.
            </p>
          </div>

          {/* Pinned Handwritten Zine Review + Registration Target */}
          <div className="flex flex-wrap items-center gap-4">
            <div className="bg-[#FAF7F2] border border-[#141413]/35 px-3 py-1.5 shadow-sm -rotate-2 relative">
              <ScotchTape className="mx-auto -mt-3.5 mb-0.5 h-3 w-10" />
              <div className="font-handwriting text-xl text-[#B52D28] leading-none">
                &ldquo;{selectedRecord.scrawlNote}&rdquo; ★
              </div>
            </div>
            <div className="flex items-center gap-2 text-[10px] font-mono text-[#141413] uppercase tracking-widest font-bold">
              <span className="w-2.5 h-2.5 rounded-full bg-[#2E6648] border border-[#141413]" />
              <span>PITCH {scratchPitchLabel}</span>
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════════════════════════
            1. PHYSICAL CARDBOARD & BRUSHED-METAL TURNTABLE DASHBOARD
            ═══════════════════════════════════════════════════════════════════════════ */}
        <div className="relative p-4 sm:p-8 lg:p-10 cardboard-plinth text-[#F3EFE6] border-2 border-[#141413] shadow-[0_24px_55px_-16px_rgba(20,20,19,0.55)] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Corner Hex Rivets & Print Crop Marks */}
          <span aria-hidden="true" className="absolute top-2 left-2 text-xs font-mono text-[#D9F044]/60 select-none">+</span>
          <span aria-hidden="true" className="absolute top-2 right-2 text-xs font-mono text-[#D9F044]/60 select-none">+</span>
          <span aria-hidden="true" className="absolute bottom-2 left-2 text-xs font-mono text-[#D9F044]/60 select-none">+</span>
          <span aria-hidden="true" className="absolute bottom-2 right-2 text-xs font-mono text-[#D9F044]/60 select-none">+</span>

          {/* Physical Masking-Tape BPM Label Pinned Top-Left */}
          <div className="lg:col-span-12 flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-3">
            <div className="masking-tape px-3.5 py-1 -rotate-1 text-[#141413] font-handwriting text-xl sm:text-2xl font-bold shadow-md">
              BPM: {displayedBpm} ({displayedBpm <= 85 ? 'CHILL' : 'UPBEAT'})
            </div>

            {/* Pinned Vintage Cassette Ephemera Tag */}
            <div className="flex items-center gap-3 text-[10px] font-mono">
              <div className="bg-[#EFE9DA] text-[#141413] border border-[#141413] px-2.5 py-1 flex items-center gap-2 shadow-sm rotate-1">
                <span className="w-2 h-2 rounded-full bg-[#141413] inline-block" />
                <span className="font-bold tracking-wider">TAPE #02 · C-60</span>
                <span className="w-2 h-2 rounded-full bg-[#141413] inline-block" />
              </div>
              <span className="hidden sm:inline text-white/60 tracking-widest">
                SERIAL NO. 1998-NBO
              </span>
            </div>
          </div>

          {/* LEFT 6 COLS: Interactive 3D Vinyl Platter, Worn Paper Slipmat & Rusty Tonearm */}
          <div className="lg:col-span-6 flex flex-col items-center justify-center relative pt-2">
            <div className="relative p-3 sm:p-4 bg-[#191714] border-2 border-[#3A352E] shadow-[inset_0_2px_12px_rgba(0,0,0,0.85),0_14px_30px_rgba(0,0,0,0.5)]">
              {/* Handwritten Marker Prompt Scrawled on Plinth Corner */}
              <div className="absolute -top-3 -left-2 z-20 bg-[#FBF7EE] text-[#141413] border border-[#141413] px-2 py-0.5 -rotate-3 font-handwriting text-lg font-bold shadow-sm">
                DRAG / SCRATCH ↻
              </div>

              {/* Visible Worn Paper Slipmat Underlay Edge */}
              <div
                ref={platterRef}
                onPointerDown={handleDiscPointerDown}
                onPointerMove={handleDiscPointerMove}
                onPointerUp={handleDiscPointerUp}
                onPointerCancel={handleDiscPointerUp}
                className="relative w-[240px] sm:w-[320px] h-[240px] sm:h-[320px] rounded-full bg-[#EAE2CE] border-[6px] border-[#4A443C] flex items-center justify-center shadow-2xl touch-none select-none cursor-grab active:cursor-grabbing"
                style={{
                  backgroundImage:
                    'radial-gradient(circle, #dfd5be 62%, #bfb399 100%)',
                }}
              >
                {/* Stroboscopic Plinth Ring Dots */}
                <div
                  aria-hidden="true"
                  className="absolute inset-1 rounded-full border-2 border-dashed border-[#3B362E]/70 pointer-events-none"
                />

                {/* Grooved Draggable Vinyl Disc + Aged Stamped Center Label */}
                <div
                  ref={discElRef}
                  className="relative w-[212px] sm:w-[286px] h-[212px] sm:h-[286px] rounded-full border-2 border-neutral-800 flex items-center justify-center shadow-[0_6px_18px_rgba(0,0,0,0.85)] will-change-transform"
                  style={{
                    transform: `rotate(${platterDegRef.current}deg)`,
                    backgroundImage:
                      'repeating-radial-gradient(circle, #181816 0, #181816 2px, #0b0b0a 3px, #0b0b0a 4px)',
                  }}
                >
                  {/* Specular Vinyl Light Sheen + Scuff Mark */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full opacity-25 pointer-events-none"
                    style={{
                      background:
                        'conic-gradient(from 40deg, transparent 0deg, rgba(255,255,255,0.4) 35deg, transparent 85deg, transparent 200deg, rgba(255,255,255,0.28) 235deg, transparent 285deg)',
                    }}
                  />

                  {/* Stroboscopic Wax Timing Mark */}
                  <div className="absolute top-3 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#D9F044]" />

                  {/* Hand-Stamped Aged Paper Center Label */}
                  <div
                    className="w-24 sm:w-28 h-24 sm:h-28 rounded-full flex flex-col items-center justify-center text-center p-2 border-2 border-[#EFE9DA]/80 shadow-inner relative overflow-hidden"
                    style={{ backgroundColor: selectedRecord.accentColor }}
                  >
                    {/* Faint Circular Ring-Wear Stamp Texture */}
                    <div className="absolute inset-0 vinyl-ring-wear opacity-50 pointer-events-none" />
                    <span className="text-[7px] font-mono tracking-[0.2em] text-[#F3EFE6]/90 uppercase font-bold relative z-10">
                      SLAPPY REC
                    </span>
                    <span className="font-display text-[9px] sm:text-[10px] font-black text-white leading-tight line-clamp-2 max-w-[78px] mt-0.5 relative z-10">
                      {selectedRecord.title}
                    </span>
                    <span className="text-[7px] font-mono text-[#D9F044] mt-0.5 relative z-10">
                      SIDE A · {effectiveRpm} RPM
                    </span>
                  </div>

                  {/* Chrome Center Spindle Pin */}
                  <div className="absolute w-3.5 h-3.5 rounded-full bg-gradient-to-br from-neutral-200 to-neutral-500 border border-neutral-800 shadow" />
                </div>

                {/* Physical Slightly Rusty Brushed-Bronze Tonearm & Playback Needle */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleMusic();
                  }}
                  aria-label={isPlayingMusic ? 'Lift playback needle' : 'Drop playback needle'}
                  className={`absolute -top-3 -right-4 sm:-right-5 w-24 sm:w-28 h-36 sm:h-44 cursor-pointer transition-transform duration-700 origin-top-right z-30 bg-transparent border-0 p-0 ${
                    isPlayingMusic ? 'rotate-[24deg]' : 'rotate-0'
                  }`}
                >
                  {/* Patina Counterweight Gimbal Housing */}
                  <div className="ml-auto mr-1 w-9 h-9 rounded-full bg-gradient-to-br from-[#7A6348] via-[#4A3B2B] to-[#261E16] border-2 border-[#9B8366] shadow-lg flex items-center justify-center">
                    <div className="w-3.5 h-3.5 rounded-full bg-[#B59E80] border border-[#241B14]" />
                  </div>
                  {/* Weathered Tubular Tonearm */}
                  <div className="w-2 h-24 sm:h-28 bg-gradient-to-r from-[#8D7D69] via-[#C6B8A3] to-[#5E4A36] mx-auto -mt-2 rotate-[12deg] shadow-md border-x border-black/40" />
                  {/* Angled Red/Bronze Headshell & Diamond Stylus */}
                  <div className="w-5 h-7 bg-gradient-to-b from-[#A84735] to-[#5D2419] border border-[#D4A67A] mx-auto -mt-1 -translate-x-2 rotate-[18deg] shadow-lg flex flex-col items-center justify-end pb-0.5">
                    <div className="w-1 h-1.5 bg-[#D9F044]" />
                  </div>
                </button>
              </div>
            </div>

            {/* Hand-Scrawled Mechanical Toggle Switch + Pitch & Volume Faders */}
            <div className="w-full max-w-md mt-6 bg-[#1C1A16] border border-white/20 p-3.5 sm:p-4 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                {/* Physical ON / OFF Rocker Switch with Handwritten Scrawl */}
                <button
                  type="button"
                  onClick={onToggleMusic}
                  className="min-h-[42px] px-4 py-2 bg-[#EFE9DA] text-[#141413] border-2 border-[#141413] shadow-[3px_3px_0_#D94C36] hover:bg-[#D9F044] pressable cursor-pointer flex items-center gap-2.5"
                >
                  <span
                    className={`w-2.5 h-2.5 rounded-full border border-[#141413] ${
                      isPlayingMusic ? 'bg-[#B52D28] shadow-[0_0_8px_#B52D28]' : 'bg-[#827C70]'
                    }`}
                  />
                  {isPlayingMusic ? <Pause size={14} /> : <Play size={14} />}
                  <span className="font-mono text-xs font-bold tracking-wider">
                    {isPlayingMusic ? 'ON // LIFT NEEDLE' : 'OFF // DROP NEEDLE'}
                  </span>
                </button>

                {/* Manual 33 / 45 RPM Mechanical Selector */}
                <div className="flex items-center border border-white/25 bg-[#11110F]">
                  {([33, 45] as const).map((rpm) => (
                    <button
                      key={rpm}
                      type="button"
                      onClick={() => setRpmOverride(rpm)}
                      className={`min-h-[38px] px-3 py-1 font-mono text-[10px] font-bold cursor-pointer transition-colors ${
                        effectiveRpm === rpm
                          ? 'bg-[#D9F044] text-[#141413]'
                          : 'text-white/65 hover:text-white'
                      }`}
                    >
                      {rpm} RPM
                    </button>
                  ))}
                </div>
              </div>

              {/* Raw Cardboard/Metal Sliders: Volume & Pitch Fader */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-white/10 text-[10px] font-mono">
                <label className="space-y-1 block">
                  <div className="flex items-center justify-between text-white/75">
                    <span className="flex items-center gap-1">
                      <Volume2 size={11} className="text-[#D9F044]" />
                      VOL GAIN
                    </span>
                    <span className="font-bold text-[#D9F044]">{volumePct}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={volumePct}
                    onChange={(e) => handleVolumeChange(Number(e.target.value))}
                    className="w-full accent-[#D9F044] cursor-pointer"
                  />
                </label>

                <label className="space-y-1 block">
                  <div className="flex items-center justify-between text-white/75">
                    <span className="flex items-center gap-1">
                      <Sliders size={11} className="text-[#D94C36]" />
                      PITCH BEND
                    </span>
                    <span className="font-bold text-[#F3EFE6]">{pitchValue.toFixed(2)}x</span>
                  </div>
                  <input
                    type="range"
                    min={0.75}
                    max={1.25}
                    step={0.05}
                    value={pitchValue}
                    onChange={(e) => handlePitchSlider(Number(e.target.value))}
                    className="w-full accent-[#D94C36] cursor-pointer"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* RIGHT 6 COLS: Track Title Banner + Crumpled Yellowing Taped Liner-Note Paper + EQ */}
          <div className="lg:col-span-6 space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-white/15 pb-4">
              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                  <span className="px-2 py-0.5 bg-[#D9F044] text-[#141413] font-bold">
                    {selectedRecord.moodTag}
                  </span>
                  <span className="text-white/60">{selectedRecord.catalogNumber}</span>
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
                  {selectedRecord.title}
                </h2>
                <p className="text-xs font-mono text-white/65">
                  {selectedRecord.genre} · {selectedRecord.tempoBpm} BPM · {selectedRecord.dedicatedTo}
                </p>
              </div>

              {/* Active Nano Banana Sleeve Print Swatch */}
              <div className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 border-2 border-[#EFE9DA] bg-[#F3EFE6] overflow-hidden shadow-lg relative rotate-2">
                <img
                  src={selectedRecord.coverImage}
                  alt={selectedRecord.title}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Crumpled Yellowing Taped Liner Notes Booklet Paper */}
            <div className="relative pt-3">
              <ScotchTape className="absolute -top-0.5 left-6 z-20 -rotate-3 h-5 w-16" />
              <ScotchTape className="hidden sm:block absolute -top-0.5 right-8 z-20 rotate-2 h-5 w-14" />

              <div
                className="relative torn-paper-sheet bg-[#F2E9CF] text-[#141413] border border-[#141413]/30 p-5 sm:p-6 shadow-2xl space-y-4"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 80% 20%, rgba(168,71,53,0.08), transparent 48%), repeating-linear-gradient(180deg, transparent 0px, transparent 25px, rgba(20,20,19,0.05) 25px, rgba(20,20,19,0.05) 26px)',
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[#141413]/30 pb-2">
                  <span className="text-[10px] font-mono tracking-[0.18em] uppercase text-[#A84735] font-bold">
                    THE STORY BEHIND THE SOUNDS
                  </span>
                  <span className="font-handwriting text-lg text-[#2E6648] font-bold">
                    ✓ Side A/B Approved
                  </span>
                </div>

                <p className="text-sm sm:text-base text-[#292621] leading-relaxed font-serif italic ink-bleed">
                  &ldquo;{selectedRecord.story}&rdquo;
                </p>

                <div className="pt-2 border-t border-dashed border-[#141413]/25 flex flex-wrap items-end justify-between gap-4">
                  <div className="space-y-1 text-[10px] font-mono text-[#33312B]">
                    {selectedRecord.tracklist.map((t) => (
                      <div key={t} className="flex items-center gap-2">
                        <span className="text-[#B52D28] font-bold">✓</span>
                        <span>{t}</span>
                      </div>
                    ))}
                  </div>

                  <RubberStamp
                    text="S. & M."
                    subtext="RECOMMENDED"
                    color="#B52D28"
                    className="-rotate-3"
                  />
                </div>
              </div>
            </div>

            {/* Equalizer Matrix */}
            <div className="flex items-end gap-1 h-7 pt-1">
              {[...Array(24)].map((_, idx) => (
                <div
                  key={idx}
                  className={`flex-1 transition-[height,background-color] duration-200 ${
                    isPlayingMusic ? 'bg-[#D9F044] animate-pulse' : 'bg-white/20 h-1.5'
                  }`}
                  style={{
                    height: isPlayingMusic ? `${Math.max(15, (idx * 17) % 100)}%` : '6px',
                    animationDuration: `${0.4 + (idx % 5) * 0.15}s`,
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════════════════════════
            2. PHYSICAL RECORD SLEEVES CRATE (RING WEAR, HYPE STICKERS & PEEK-OUT DISCS)
            ═══════════════════════════════════════════════════════════════════════════ */}
        <div className="space-y-6">
          <div className="border-b-2 border-[#141413] pb-3 flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#A84735] font-bold">
                THE GATEFOLD CRATE // {VINYL_CATALOG.length} COLLECTOR PRESSINGS
              </div>
              <h3 className="font-display text-3xl sm:text-4xl font-black">Record Sleeves</h3>
            </div>
            <div className="font-handwriting text-xl sm:text-2xl text-[#33312B] -rotate-1">
              Pull a sleeve to spin on the deck ♥
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10 pt-2">
            {VINYL_CATALOG.map((rec) => {
              const isLoaded = selectedRecord.id === rec.id;
              return (
                <div
                  key={rec.id}
                  onClick={() => handleRecordClick(rec)}
                  className="group relative cursor-pointer select-none pr-10 sm:pr-14 transition-transform duration-200 hover:-translate-y-1"
                  style={{ transform: `rotate(${isLoaded ? 0 : rec.tiltDeg}deg)` }}
                >
                  {/* Inner Printed Sleeve & Peek-Out Grooved Vinyl Disc */}
                  <div
                    className={`absolute top-2 bottom-2 right-0 w-4/5 bg-[#F5EFE0] border border-[#141413] p-3 flex flex-col justify-between transition-transform duration-500 ease-out shadow-md ${
                      isLoaded
                        ? 'translate-x-2 sm:translate-x-3'
                        : 'translate-x-0 group-hover:translate-x-2 sm:group-hover:translate-x-3'
                    }`}
                  >
                    <div className="text-right space-y-1">
                      <div className="text-[8px] font-mono uppercase text-[#B52D28] font-bold tracking-wider">
                        SIDE A / B
                      </div>
                      {rec.tracklist.map((tr) => (
                        <div key={tr} className="text-[8px] sm:text-[9px] font-mono text-[#141413] truncate">
                          {tr}
                        </div>
                      ))}
                    </div>

                    {/* Peeking Grooved Vinyl Disc Slide-Out + Rotation */}
                    <div
                      className={`self-end w-24 h-24 rounded-full bg-neutral-900 border border-neutral-700 flex items-center justify-center transition-transform duration-500 ease-out shadow-xl ${
                        isLoaded
                          ? 'translate-x-7 rotate-180'
                          : 'translate-x-4 group-hover:translate-x-7 group-hover:rotate-180'
                      }`}
                      style={{
                        backgroundImage:
                          'repeating-radial-gradient(circle, #222 0, #222 2px, #0f0f0f 3px, #0f0f0f 4px)',
                      }}
                    >
                      <div
                        className="w-9 h-9 rounded-full border border-white/30 flex items-center justify-center p-1 text-center"
                        style={{ backgroundColor: rec.accentColor }}
                      >
                        <span className="text-[5px] font-mono font-bold text-white leading-tight line-clamp-2">
                          {rec.title}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Outer Distressed Cardboard Jacket */}
                  <div
                    className={`relative z-10 p-4 border-2 transition-[border-color,background-color,color,box-shadow] duration-200 flex flex-col justify-between space-y-3.5 shadow-[4px_6px_14px_rgba(20,20,19,0.22)] ${
                      isLoaded
                        ? 'bg-[#141413] text-[#F3EFE6] border-[#D9F044]'
                        : 'bg-[#FAF5E8] text-[#141413] border-[#141413] group-hover:shadow-[8px_12px_22px_rgba(20,20,19,0.28)]'
                    }`}
                  >
                    {/* Peeling Hype Sticker Top-Left & Price Sticker Top-Right */}
                    <div
                      className="absolute -top-2.5 left-2 z-30 px-2 py-0.5 text-[8px] font-mono font-bold uppercase tracking-wider text-white border border-[#141413] -rotate-3 shadow-sm"
                      style={{ backgroundColor: rec.hypeColor }}
                    >
                      {rec.hypeSticker}
                    </div>
                    <div className="absolute -top-2 right-2 z-30 bg-[#EFE6AE] text-[#141413] border border-[#141413]/50 px-1.5 py-0.5 text-[7px] font-mono font-bold rotate-2 shadow-xs">
                      {rec.priceTag}
                    </div>

                    {/* Cover Print + Circular Vinyl Ring-Wear Imprint Overlay */}
                    <div className="relative aspect-square overflow-hidden border border-[#141413]/30 mt-1">
                      <WebGLHalftoneImage
                        src={rec.coverImage}
                        alt={rec.title}
                        aspectClassName="aspect-square"
                        immediate={true}
                      />
                      {/* Physical Cardboard Ring-Wear Overlay */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 vinyl-ring-wear opacity-70"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[9px] font-mono tracking-widest uppercase gap-2">
                        <span className="text-[#D94C36] font-bold truncate">{rec.moodTag}</span>
                        <span className="opacity-65 truncate">{rec.genre}</span>
                      </div>
                      <h4 className="font-display text-lg font-bold truncate">{rec.title}</h4>
                    </div>

                    <div className="pt-2 flex items-center justify-between border-t border-current/20 text-[10px] font-mono">
                      <span className="opacity-65">{rec.tempoBpm} BPM</span>
                      <span className="font-bold flex items-center gap-1">
                        {isLoaded && isPlayingMusic ? (
                          <span className="text-[#D9F044] flex items-center gap-1">
                            <Disc3 size={11} className="animate-spin" /> SPINNING
                          </span>
                        ) : isLoaded ? (
                          <span className="text-[#D9F044]">ON DECK</span>
                        ) : (
                          <span className="opacity-70">{rec.rpm} RPM</span>
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
