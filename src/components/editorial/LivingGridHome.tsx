import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  ArrowUpRight,
  Sparkles,
  Dice5,
  Disc3,
  Calendar,
  Lock,
  Layers,
  Settings2,
  Check,
  Eye,
  Flame,
  Radio,
} from 'lucide-react';
import { EditorialSectionId } from './SiteHeader';
import { EDITORIAL_PHOTOS } from '../../utils/editorialMedia';
import { TrackInfo } from '../../utils/audioEngine';
import { PolaroidMemory } from '../../utils/polaroidMemories';
import { RANDOMIZER_ITEMS, RandomizerItem } from '../../utils/slappyArcade';

export interface LivingGridHomeProps {
  onNavigate: (section: EditorialSectionId) => void;
  memories: PolaroidMemory[];
  currentTrack: TrackInfo;
  isPlayingMusic: boolean;
  onToggleMusic: () => void;
  onOpenMemoryLightbox: (memory: PolaroidMemory) => void;
}

const VIDEO_PRESETS = [
  {
    id: 'loft_cinematic',
    title: 'Warm Loft Ambience',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    poster: EDITORIAL_PHOTOS.sundayEmbrace,
    caption: 'Quiet morning light drifting through linen curtains.',
  },
  {
    id: 'ocean_sunset',
    title: 'Pacific Highway Drift',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    poster: EDITORIAL_PHOTOS.oceanSunset,
    caption: 'Golden hour along the cliffside road.',
  },
  {
    id: 'vinyl_turntable',
    title: 'Spinning Vinyl Sessions',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4',
    poster: EDITORIAL_PHOTOS.vinylTurntable,
    caption: 'Side B echoes over teakwood shelves.',
  },
];

const CHAOS_STATS = [
  { metric: '99.8%', label: 'Arguments won by Mrs. Slappy with zero evidence', badge: 'UNCONTESTED' },
  { metric: '17x', label: 'Times the same song was repeated on one road trip', badge: 'AUX CORD SOVEREIGNTY' },
  { metric: '2:45 AM', label: 'Average hour emergency hot pot or burgers are eaten', badge: 'CIVIC DUTY' },
  { metric: '100%', label: 'Likelihood of Mr. Slappy losing his keys in his pocket', badge: 'STATISTICAL FACT' },
  { metric: '8 Hoodies', label: 'Officially declared permanent property of Mrs. Slappy', badge: 'TREATY LAW' },
];

/* ── Asymmetric editorial volumes config — restrained palette ── */
const VOLUMES = [
  {
    id: 'index' as EditorialSectionId,
    num: '01',
    title: 'The Living Grid',
    desc: 'The continuous architectural canvas — unpredictable surprises and colour blocks that rearrange every visit.',
    tag: 'CURRENT VIEW',
    family: 'Night',
    colSpan: 'col-span-2 md:col-span-7',
    minH: 'min-h-[170px] sm:min-h-[220px] md:min-h-[260px]',
    bg: 'bg-[#181513]',
    text: 'text-white',
    badge: 'bg-white/10 text-white/70 border border-white/15',
    accent: '#d9f46b',
  },
  {
    id: 'sound' as EditorialSectionId,
    num: '02',
    title: 'The Sound',
    desc: 'Vinyl turntables, mood radio channels, and the stories behind the songs.',
    tag: 'SIGNAL',
    family: 'Signal',
    colSpan: 'col-span-1 md:col-span-5',
    minH: 'min-h-[170px] sm:min-h-[200px]',
    bg: 'bg-white',
    text: 'text-[#181513]',
    badge: 'bg-[#181513]/5 text-[#181513] border border-[#181513]/10',
    accent: '#8e3542',
  },
  {
    id: 'gazette' as EditorialSectionId,
    num: '03',
    title: 'The Gazette',
    desc: 'Fictional couple newspaper, AI editor editions, and living quote archive.',
    tag: 'EDITORIAL',
    family: 'Paper',
    colSpan: 'col-span-1 md:col-span-4',
    minH: 'min-h-[170px] sm:min-h-[200px]',
    bg: 'bg-white',
    text: 'text-[#181513]',
    badge: 'bg-[#181513]/5 text-[#181513] border border-[#181513]/10',
    accent: '#181513',
  },
  {
    id: 'letters' as EditorialSectionId,
    num: '04',
    title: 'The Letters',
    desc: 'Wax-sealed Open When messages and time capsules locked until 2030.',
    tag: 'SEALED',
    family: 'Private',
    colSpan: 'col-span-1 md:col-span-4',
    minH: 'min-h-[170px] sm:min-h-[200px]',
    bg: 'bg-white',
    text: 'text-[#181513]',
    badge: 'bg-[#8e3542]/10 text-[#8e3542] border border-[#8e3542]/20',
    accent: '#8e3542',
  },
  {
    id: 'atlas' as EditorialSectionId,
    num: '05',
    title: 'The Atlas',
    desc: 'Places we went and bucket-list destinations we still owe each other.',
    tag: 'PLACES',
    family: 'Paper',
    colSpan: 'col-span-1 md:col-span-4',
    minH: 'min-h-[170px] sm:min-h-[200px]',
    bg: 'bg-white',
    text: 'text-[#181513]',
    badge: 'bg-[#181513]/5 text-[#181513] border border-[#181513]/10',
    accent: '#181513',
  },
  {
    id: 'playground' as EditorialSectionId,
    num: '06',
    title: 'The Playground',
    desc: 'Who knows who better, truth or dare, memory match, and mood matrix.',
    tag: 'PLAY',
    family: 'Play',
    colSpan: 'col-span-1 md:col-span-6',
    minH: 'min-h-[170px] sm:min-h-[200px]',
    bg: 'bg-white',
    text: 'text-[#181513]',
    badge: 'bg-[#D9F944] text-[#181513] font-bold border border-[#c2e42d]',
    accent: '#181513',
  },
  {
    id: 'about' as EditorialSectionId,
    num: '07',
    title: 'About Us',
    desc: 'The official lore glossary, relationship statistics, and our manifesto.',
    tag: 'LORE',
    family: 'Paper',
    colSpan: 'col-span-1 md:col-span-6',
    minH: 'min-h-[170px] sm:min-h-[200px]',
    bg: 'bg-white',
    text: 'text-[#181513]',
    badge: 'bg-[#181513]/5 text-[#181513] border border-[#181513]/10',
    accent: '#181513',
  },
  {
    id: 'archive' as EditorialSectionId,
    num: '08',
    title: 'The Archive',
    desc: '3D Photo Wheel, 35mm filmstrip, masonry wall, and chronological history.',
    tag: 'MEMORY',
    family: 'Memory',
    colSpan: 'col-span-2 md:col-span-12',
    minH: 'min-h-[130px] sm:min-h-[150px]',
    bg: 'bg-[#181513]',
    text: 'text-white',
    badge: 'bg-white/10 text-white/70 border border-white/15',
    accent: '#d9f46b',
  },
] as const;

export const LivingGridHome: React.FC<LivingGridHomeProps> = ({
  onNavigate,
  memories,
  currentTrack,
  isPlayingMusic,
  onToggleMusic,
  onOpenMemoryLightbox,
}) => {
  const [activeVideo, setActiveVideo] = useState(VIDEO_PRESETS[0]);
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  const [videoTimestamp, setVideoTimestamp] = useState('00:18');
  const [showVideoManager, setShowVideoManager] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [chaosIndex, setChaosIndex] = useState(0);
  const [activeRandomItem, setActiveRandomItem] = useState<RandomizerItem>(RANDOMIZER_ITEMS[0]);
  const [isRollingDice, setIsRollingDice] = useState(false);

  const reelRef = useRef<HTMLDivElement>(null);
  const [isReelHovered, setIsReelHovered] = useState(false);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;

    const updateTime = () => {
      const cur = Math.floor(vid.currentTime);
      const mins = String(Math.floor(cur / 60)).padStart(2, '0');
      const secs = String(cur % 60).padStart(2, '0');
      setVideoTimestamp(`${mins}:${secs}`);
    };

    vid.addEventListener('timeupdate', updateTime);
    return () => vid.removeEventListener('timeupdate', updateTime);
  }, []);

  const handleToggleVideoPlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().then(() => setIsVideoPlaying(true)).catch(() => { });
    } else {
      vid.pause();
      setIsVideoPlaying(false);
    }
  };

  const handleToggleVideoMute = () => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    setIsVideoMuted(vid.muted);
  };

  const handleRollDice = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsRollingDice(true);
    setTimeout(() => {
      const nextIdx = Math.floor(Math.random() * RANDOMIZER_ITEMS.length);
      setActiveRandomItem(RANDOMIZER_ITEMS[nextIdx]);
      setIsRollingDice(false);
    }, 350);
  };

  const reelItems = useMemo(() => {
    return [
      { id: 'r1', type: 'photo', src: EDITORIAL_PHOTOS.sundayEmbrace, title: 'Sunday Bed Peace', tag: 'SANCTUARY', color: 'border-l-4 border-l-[#7D3C46]' },
      { id: 'r2', type: 'quote', text: "I wasn\u2019t even mad, I was just right in advance.", author: 'Mrs. Slappy', tag: 'OVERHEARD', color: 'border-l-4 border-l-[#C85A32]' },
      { id: 'r3', type: 'photo', src: EDITORIAL_PHOTOS.coffeeHands, title: 'Morning Light', tag: 'COFFEE NOTES', color: 'border-l-4 border-l-[#2E6648]' },
      { id: 'r4', type: 'stat', value: '828 DAYS', sub: 'Of continuous laughter', tag: 'RECORD', color: 'border-l-4 border-l-[#D9F944]' },
      { id: 'r5', type: 'photo', src: EDITORIAL_PHOTOS.oceanSunset, title: 'Pacific Sunset', tag: 'ESCAPE', color: 'border-l-4 border-l-[#2B50AA]' },
      { id: 'r6', type: 'quote', text: '"Level 5 hot pot is not that spicy, watch me."', author: 'Mr. Slappy', tag: 'DISASTER', color: 'border-l-4 border-l-[#E8982C]' },
      { id: 'r7', type: 'photo', src: EDITORIAL_PHOTOS.vinylTurntable, title: 'Side B Acoustics', tag: 'SOUNDTRACK', color: 'border-l-4 border-l-[#B4A7D6]' },
      { id: 'r8', type: 'photo', src: '/images/rooftop_burgers.jpg', title: 'Rooftop 2 AM', tag: 'MUNCHIES', color: 'border-l-4 border-l-[#8E3542]' },
    ];
  }, []);

  const featuredMemory = memories[0] || null;

  return (
    <div className="relative min-h-screen bg-[#F8F6F0] text-[#181513] overflow-hidden">
      {/* =========================================================================
          CREATIVE BACKGROUND ELEMENTS: WAVY SHAPES & OVERLAPPING COLOR BLOCKS
          ========================================================================= */}
      {/* Subtle single-colour warm glow — top right only */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -right-32 w-[500px] h-[500px] opacity-10 blur-3xl rounded-full"
        style={{ background: 'radial-gradient(circle, #c85a32 0%, transparent 70%)' }}
      />

      {/* Architectural hairline coordinate grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-20 [background-size:80px_80px] [background-image:linear-gradient(to_right,#C8BEB4_1px,transparent_1px),linear-gradient(to_bottom,#C8BEB4_1px,transparent_1px)]"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12 sm:space-y-16">
        {/* =========================================================================
            HEADER MANIFESTO & COLORFUL BRAND BAR
            ========================================================================= */}
        <section className="relative pb-8 pt-2">
          {/* Single minimal label row — no colour overload */}
          <div className="flex flex-wrap items-center gap-3 mb-4 text-[10px] font-mono tracking-widest uppercase">
            <span className="px-2.5 py-0.5 rounded-full bg-[#181513] text-[#F8F6F0] font-bold">
              VOL. 001 · ALWAYS OPEN
            </span>
            <span className="px-2.5 py-0.5 rounded-full border border-[#DDD4C8] text-[#827870]">
              99% UNSERIOUS
            </span>
            <span className="text-[#827870] ml-auto hidden md:inline">
              INDEX // 12-COLUMN LIVING GRID
            </span>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#DDD4C8] pb-8">
            <div className="space-y-3">
              <h1 className="font-display text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-[#181513] leading-[0.95]">
                A little chaos.
                <br />
                <span className="italic font-normal text-[#8E3542]">
                  A lot of us.
                </span>
              </h1>
            </div>

            <div className="max-w-md space-y-3 text-sm text-[#4A423D] border-l-2 border-[#DDD4C8] pl-4 py-1">
              <p className="leading-relaxed">
                An unconventional digital universe. Personal photography, cinematic video, vinyl culture,
                secret letters, and questionably delicious midnight recipes.
              </p>
              <div className="flex items-center gap-3 text-xs font-mono text-[#827870]">
                <span className="text-[#2E6648] font-bold">● ONLINE</span>
                <span>// LAT 34.05°N · LON 118.24°W</span>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            THE LIVING GRID: ARCHITECTURAL 2-COL MOBILE & 12-COL DESKTOP
            ========================================================================= */}
        <section className="relative">
            <div className="grid grid-cols-2 md:grid-cols-12 gap-3 sm:gap-4 lg:gap-5 auto-rows-[minmax(120px,auto)]">
              {/* -------------------------------------------------------------
                CELL 01: CINEMATIC VIDEO HERO (Spans 2 cols mobile, 8 cols desktop)
                ------------------------------------------------------------- */}
                <div className="col-span-2 md:col-span-8 md:row-span-3 relative rounded-2xl overflow-hidden border border-[#D5C9BE] bg-[#181513] group shadow-xl flex flex-col justify-between min-h-[380px] sm:min-h-[470px]">
                  {/* Background Video Element */}
                  <video
                    ref={videoRef}
                    src={activeVideo.url}
                    poster={activeVideo.poster}
                    autoPlay
                    muted={isVideoMuted}
                    loop
                    playsInline
                    className="absolute inset-0 w-full h-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-102"
                  />

                  {/* Full-bleed gradient overlay — no disconnected white slab */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/40" />

                  {/* Live indicator top-left */}
                  <div className="pointer-events-none absolute top-4 left-4 text-[10px] font-mono text-white/80 tracking-widest flex items-center gap-2 z-10">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#D9F944] animate-ping" />
                    <span className="px-2 py-0.5 rounded bg-black/60 backdrop-blur-md text-white font-bold">
                      LIVE VIDEO // 001 · {videoTimestamp}
                    </span>
                    <span className="hidden sm:inline text-white/60">| COORD: 34.05°N, 118.24°W</span>
                  </div>

                  {/* Video Manager Button in top-right */}
                  <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowVideoManager(!showVideoManager)}
                      className="px-3 py-1.5 text-xs font-mono rounded-full bg-black/50 hover:bg-black/75 backdrop-blur-md text-white border border-white/30 transition-all flex items-center gap-1.5 cursor-pointer shadow-md"
                      title="Switch video loop"
                    >
                      <Settings2 size={13} className="text-[#D9F944]" />
                      <span>Presets</span>
                    </button>
                  </div>

                  {/* ── OVERLAID title/caption directly on video (gradient bottom) ── */}
                  <div className="relative z-10 mt-auto px-5 sm:px-6 pb-5 sm:pb-6 space-y-1">
                    {/* Category tag */}
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-[10px] font-mono uppercase tracking-widest text-[#D9F944] font-extrabold">
                        A LITTLE WORLD WE MADE
                      </span>
                      <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-[#2E6648] text-white font-bold">
                        COUPLE ARCHIVE
                      </span>
                    </div>
                    {/* Main title */}
                    <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white drop-shadow-md">
                      Unfiltered moments. Loud music. Bad jokes. Good memories.
                    </h2>
                    {/* Caption */}
                    <p className="text-xs text-white/70 leading-relaxed">
                      {activeVideo.caption}
                    </p>
                    {/* Controls row */}
                    <div className="pt-3 flex items-center justify-between border-t border-white/20 text-xs">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleToggleVideoPlay}
                          className="p-2 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white transition-colors cursor-pointer"
                          aria-label={isVideoPlaying ? 'Pause video' : 'Play video'}
                        >
                          {isVideoPlaying ? <Pause size={12} /> : <Play size={12} className="ml-0.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={handleToggleVideoMute}
                          className="p-2 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white transition-colors cursor-pointer"
                          aria-label={isVideoMuted ? 'Unmute video' : 'Mute video'}
                        >
                          {isVideoMuted ? <VolumeX size={12} /> : <Volume2 size={12} />}
                        </button>
                        <span className="font-mono text-[11px] text-white/60">
                          {videoTimestamp}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onNavigate('archive')}
                        className="font-mono font-bold text-xs flex items-center gap-1 group/btn cursor-pointer px-3 py-1.5 rounded-full bg-[#D9F944] text-[#181513] transition-transform hover:scale-105"
                      >
                        <span>ENTER WHEEL</span>
                        <ArrowUpRight size={13} className="transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                      </button>
                    </div>
                  </div>

                  {/* Video Presets Selector Popover */}
                  {showVideoManager && (
                    <div className="absolute top-14 right-4 z-30 p-3 rounded-xl bg-white border border-[#D5C9BE] shadow-2xl w-64 space-y-2">
                      <div className="text-[10px] font-mono text-[#827870] tracking-widest uppercase font-bold">
                        Select Atmospheric Video
                      </div>
                      {VIDEO_PRESETS.map((vp) => (
                        <button
                          key={vp.id}
                          type="button"
                          onClick={() => {
                            setActiveVideo(vp);
                            setShowVideoManager(false);
                          }}
                          className={`w-full text-left p-2.5 rounded-lg text-xs transition-colors flex items-center justify-between cursor-pointer ${activeVideo.id === vp.id
                              ? 'bg-[#181513] text-[#F8F6F0]'
                              : 'hover:bg-[#F2ECE4] text-[#181513]'
                            }`}
                        >
                          <div>
                            <div className="font-bold">{vp.title}</div>
                            <div className="text-[10px] opacity-75">{vp.caption}</div>
                          </div>
                          {activeVideo.id === vp.id && <Check size={14} className="text-[#D9F944]" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* -------------------------------------------------------------
                CELL 02: 01 / AUDIO CARD (Obsidian Glass + Lime Visualizer)
                ------------------------------------------------------------- */}
                <div
                  onClick={() => onNavigate('sound')}
                  className="col-span-2 md:col-span-4 md:row-span-1 rounded-2xl p-5 bg-[#181513] text-[#FAF7F2] border border-[#2D2A27] flex flex-col justify-between cursor-pointer hover:border-[#D9F944] transition-all group shadow-lg relative overflow-hidden"
                >
                  {/* Subtle green ambient glow behind */}
                  <div className="pointer-events-none absolute -bottom-8 -right-8 w-32 h-32 rounded-full bg-[#2E6648]/40 blur-2xl" />

                  <div className="flex items-center justify-between text-[10px] font-mono tracking-widest text-white/60">
                    <span className="font-bold text-[#D9F944]">01 / AUDIO</span>
                    <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/10 text-white font-mono text-[9px]">
                      <Disc3 size={11} className={isPlayingMusic ? 'animate-spin text-[#D9F944]' : ''} />
                      {isPlayingMusic ? 'SPINNING' : 'PAUSED'}
                    </span>
                  </div>

                  <div className="space-y-1 py-2 relative z-10">
                    <div className="font-display text-xl font-bold group-hover:text-[#D9F944] transition-colors truncate text-white">
                      {currentTrack.title}
                    </div>
                    <div className="text-xs text-white/70 line-clamp-1">
                      {currentTrack.genre} · {currentTrack.tempoBpm} BPM
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs relative z-10">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleMusic();
                      }}
                      className="px-3.5 py-1.5 rounded-full bg-[#D9F944] text-[#181513] font-mono font-bold text-xs flex items-center gap-1.5 transition-transform hover:scale-105 cursor-pointer shadow-md"
                    >
                      {isPlayingMusic ? <Pause size={12} /> : <Play size={12} className="ml-0.5" />}
                      <span>{isPlayingMusic ? 'PAUSE' : 'PLAY'}</span>
                    </button>
                    <span className="font-mono text-[10px] text-white/50 flex items-center gap-1 group-hover:text-white">
                      VINYL SOUNDTRACK ↗
                    </span>
                  </div>
                </div>

                {/* -------------------------------------------------------------
                CELL 03: 02 / CHAOS CARD (Clean Editorial Paper + Lime Signal Badge)
                ------------------------------------------------------------- */}
                <div
                  onClick={() => setChaosIndex((prev) => (prev + 1) % CHAOS_STATS.length)}
                  className="col-span-1 md:col-span-4 md:row-span-1 rounded-2xl p-4 sm:p-5 bg-white/90 backdrop-blur-sm text-[#181513] border border-[#DDD4C8] flex flex-col justify-between cursor-pointer hover:border-[#181513] transition-all group shadow-sm"
                >
                      <div className="flex items-center justify-between text-[10px] font-mono tracking-widest uppercase text-[#827870]">
                        <span className="flex items-center gap-1 font-bold text-[#181513]">
                          <Flame size={12} className="text-[#C85A32]" />
                          <span className="hidden sm:inline">02 / </span>CHAOS
                        </span>
                          <span className="px-1.5 py-0.5 rounded bg-[#D9F944] text-[#181513] text-[9px] font-bold border border-[#c2e42d]">
                            TAP
                          </span>
                      </div>

                      <div className="py-1">
                          <div className="font-display text-2xl sm:text-4xl font-black tracking-tight text-[#181513]">
                            {CHAOS_STATS[chaosIndex].metric}
                          </div>
                            <div className="text-[11px] sm:text-xs font-medium text-[#4A423D] mt-1 leading-snug line-clamp-2">
                              {CHAOS_STATS[chaosIndex].label}
                            </div>
                          </div>

                            <div className="text-[9px] font-mono text-[#827870] flex items-center justify-between pt-1.5 border-t border-[#DDD4C8]/80">
                              <span className="font-bold truncate text-[#181513]">{CHAOS_STATS[chaosIndex].badge}</span>
                              <span className="shrink-0 ml-1">#{chaosIndex + 1}/5</span>
                            </div>
                          </div>

                          {/* -------------------------------------------------------------
                CELL 04: ARCHITECTURAL CELL (Split Matcha Green Accent)
                ------------------------------------------------------------- */}
                          <div className="hidden md:flex md:col-span-4 md:row-span-1 rounded-2xl bg-gradient-to-br from-[#2E6648] to-[#1E4530] text-[#F8F6F0] p-5 flex-col justify-between border border-[#3C7B58] shadow-md relative overflow-hidden">
                            <div className="flex items-center justify-between text-[10px] font-mono">
                              <span className="text-[#D9F944] font-bold">// SEC.03 · MATCHA</span>
                              <span className="px-2 py-0.5 rounded-full bg-white/10 text-white text-[9px]">
                                BED PEACE COVENANT
                              </span>
                            </div>
                            <div className="font-display italic text-base leading-relaxed text-white/90 my-auto">
                              "If we leave the duvet before 1:00 PM on Sunday, society wins."
                            </div>
                            <div className="flex justify-between items-center text-[9px] font-mono text-white/60 pt-2 border-t border-white/15">
                              <span>SLAPPY SACRED RULE #01</span>
                              <span>100% RELAXATION</span>
                            </div>
                          </div>

                          {/* -------------------------------------------------------------
                CELL 05: 03 / PRIVATE LETTER (Restrained Paper + Wax Stamp)
                ------------------------------------------------------------- */}
                          <div
                            onClick={() => onNavigate('letters')}
                            className="col-span-1 md:col-span-4 md:row-span-1 rounded-2xl p-4 sm:p-5 bg-white/90 backdrop-blur-sm text-[#181513] border border-[#DDD4C8] flex flex-col justify-between cursor-pointer hover:border-[#8E3542] transition-all group shadow-sm"
                          >
                                <div className="flex items-center justify-between text-[10px] font-mono tracking-widest text-[#827870] font-bold">
                                  <span className="truncate">03 / LETTERS</span>
                                  <span className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-[#8E3542]/10 text-[#8E3542] text-[9px] border border-[#8E3542]/20 shrink-0">
                                    <Lock size={9} />
                                    <span>SEALED</span>
                                  </span>
                                </div>

                                    <div className="py-1">
                                      <div className="font-display text-base sm:text-lg font-bold text-[#181513] group-hover:text-[#8E3542] transition-colors leading-snug">
                                        "For your eyes only."
                                      </div>
                                        <div className="text-[11px] sm:text-xs text-[#6B615A] mt-1 leading-relaxed line-clamp-2">
                                          Wax-sealed digital envelopes. Open when missing each other or at 2:00 AM.
                                        </div>
                                      </div>

                                        <div className="flex items-center justify-between pt-1.5 border-t border-[#DDD4C8]/80 text-[9px] font-mono font-bold">
                                          <span className="text-[#827870]">OPEN WHEN ↗</span>
                                          <span className="text-[#8E3542] underline">BREAK WAX</span>
                                        </div>
                                      </div>

                                      {/* -------------------------------------------------------------
                CELL 06: 04 / ARCHIVE CALENDAR (Terracotta Date Accent)
                ------------------------------------------------------------- */}
                                      <div
                                        onClick={() => onNavigate('archive')}
                                        className="col-span-1 md:col-span-4 md:row-span-1 rounded-2xl p-4 sm:p-5 bg-white/90 backdrop-blur-sm text-[#181513] border border-[#DDD4C8] flex flex-col justify-between cursor-pointer hover:border-[#C85A32] transition-all group shadow-sm"
                                      >
                                        <div className="flex items-center justify-between text-[10px] font-mono tracking-widest text-[#827870]">
                                          <span className="font-bold text-[#181513] truncate">04 / DATE</span>
                                          <Calendar size={12} className="text-[#C85A32] shrink-0" />
                                        </div>

                                            <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2 py-1">
                                              <span className="font-display text-2xl sm:text-3xl font-extrabold text-[#C85A32]">
                                                AUG 17
                                              </span>
                                                <div className="text-[11px] sm:text-xs text-[#4A423D] leading-tight">
                                                  <div className="font-bold text-[#181513] truncate">Rooftop Burger</div>
                                                  <div className="text-[10px] text-[#827870] truncate">5th Ave rainstorm</div>
                                                </div>
                                              </div>

                                                  <div className="flex items-center justify-between pt-1.5 border-t border-[#DDD4C8]/80 text-[9px] font-mono text-[#827870]">
                                                    <span className="truncate">VOL. 001</span>
                                                    <span className="font-bold text-[#C85A32] group-hover:underline flex items-center gap-0.5 shrink-0">
                                                      VIEW ↗
                                                    </span>
                                                  </div>
                                              </div>

                                              {/* -------------------------------------------------------------
                CELL 07: 05 / VISUAL PHOTO CARD (Rich Twilight Vignette)
                ------------------------------------------------------------- */}
                                              <div
                                                onClick={() => featuredMemory && onOpenMemoryLightbox(featuredMemory)}
                                                className="col-span-1 md:col-span-4 md:row-span-1 relative rounded-2xl overflow-hidden border border-[#D5C9BE] bg-[#181513] cursor-pointer group shadow-sm min-h-[140px] sm:min-h-[160px] flex flex-col justify-end p-3.5 sm:p-5 text-white"
                                              >
                                                <img
                                                  src={featuredMemory?.imageUrl || EDITORIAL_PHOTOS.coffeeHands}
                                                  alt="Featured memory"
                                                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                />
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

                                                    <div className="relative z-10 space-y-0.5 sm:space-y-1">
                                                      <div className="text-[9px] sm:text-[10px] font-mono tracking-widest text-[#D9F944] uppercase font-bold flex items-center justify-between">
                                                        <span>05 / PHOTO</span>
                                                        <span className="px-1 py-0.2 rounded bg-black/60 text-[8px]">EXPAND</span>
                                                      </div>
                                                        <div className="font-display text-xs sm:text-base font-bold truncate text-white">
                                                          {featuredMemory?.title || 'Morning Light on Linen'}
                                                        </div>
                                                          <div className="text-[9px] font-mono text-white/80 flex items-center justify-between pt-1 border-t border-white/20">
                                                            <span className="truncate">{featuredMemory?.date || 'Always, us.'}</span>
                                                            <Eye size={10} className="shrink-0 text-[#D9F944]" />
                                                          </div>
                                                        </div>
                                                      </div>

                                                      {/* -------------------------------------------------------------
                CELL 08: 06 / MIDNIGHT MYSTERY CARD (Cobalt & Dice Accent)
                ------------------------------------------------------------- */}
                                                      <div
                                                        onClick={() => onNavigate('playground')}
                                                        className="col-span-2 md:col-span-4 md:row-span-1 rounded-2xl p-4 sm:p-5 bg-gradient-to-br from-[#1C2541] via-[#161D33] to-[#0B0D17] text-[#FAF7F2] border border-[#2F3E68] flex flex-col justify-between cursor-pointer hover:border-[#D9F944] transition-all group shadow-lg"
                                                      >
                                                        <div className="flex items-center justify-between text-[10px] font-mono tracking-widest text-white/70">
                                                          <span className="text-[#70B7D8] font-bold">06 / RANDOMIZER</span>
                                                          <span className="text-[#D9F944] font-bold flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/10 text-[9px]">
                                                            <Dice5 size={11} className={isRollingDice ? 'animate-spin' : ''} />
                                                            <span>ARCADE</span>
                                                          </span>
                                                        </div>

                                                        <div className="py-2">
                                                          <div className="text-[9px] font-mono uppercase text-[#D9F944] font-bold">
                                                            {activeRandomItem.category} // {activeRandomItem.vibeTag}
                                                          </div>
                                                          <div className="font-display text-base font-bold text-white group-hover:text-[#D9F944] transition-colors mt-0.5 truncate">
                                                            {activeRandomItem.title}
                                                          </div>
                                                          <p className="text-xs text-white/80 line-clamp-2 mt-1 leading-snug">
                                                            {activeRandomItem.description}
                                                          </p>
                                                        </div>

                                                        <div className="flex items-center justify-between pt-2 border-t border-white/15 text-xs font-mono">
                                                          <button
                                                            type="button"
                                                            onClick={handleRollDice}
                                                            className="px-3 py-1 rounded-full bg-[#D9F944] text-[#181513] font-bold text-xs hover:bg-white transition-colors cursor-pointer shadow"
                                                          >
                                                            ROLL DICE
                                                          </button>
                                                          <span className="text-white/60 text-[10px] flex items-center gap-1 group-hover:text-white">
                                                            PLAYGROUND ↗
                                                          </span>
                                                        </div>
                                                      </div>
                                                    </div>
                                                  </section>

                                                  {/* =========================================================================
            CONTINUOUS MOTION SYSTEM 1: HIGH CONTRAST RUNNING TICKER
            ========================================================================= */}
                                                  <section className="rounded-xl overflow-hidden shadow-md border border-[#181513]">
                                                    <div className="py-3 bg-[#181513] text-[#D9F944] font-mono text-xs tracking-widest uppercase font-bold overflow-hidden">
                                                      <div className="flex items-center gap-8 whitespace-nowrap animate-marquee">
                                                        <span>GOOD MUSIC / BAD JOKES / OUR LITTLE WORLD / REPEAT</span>
                                                        <span className="text-[#C85A32]">✦</span>
                                                        <span>VOL. 001 · MR. &amp; MRS. SLAPPY INDEX®</span>
                                                        <span className="text-[#2E6648]">✦</span>
                                                        <span>BED PEACE SANCTUARY // LAT 34.05°N · LON 118.24°W</span>
                                                        <span className="text-[#B4A7D6]">✦</span>
                                                        <span>99% UNSERIOUS // 100% TOGETHER</span>
                                                        <span className="text-[#D9F944]">✦</span>
                                                        <span>GOOD MUSIC / BAD JOKES / OUR LITTLE WORLD / REPEAT</span>
                                                      </div>
                                                    </div>
                                                  </section>

                                                  {/* =========================================================================
            CONTINUOUS MOTION SYSTEM 2: CONTINUOUS FILM REEL (COLOR ACCENTED)
            ========================================================================= */}
                                                  <section className="space-y-4">
                                                    <div className="flex items-center justify-between">
                                                      <div className="space-y-0.5">
                                                        <div className="text-[10px] font-mono uppercase tracking-widest text-[#C85A32] font-bold">
                                                          SYSTEM 02 // CONTINUOUS FILM REEL
                                                        </div>
                                                        <h2 className="font-display text-2xl font-bold tracking-tight">
                                                          Moments moving quietly through the day.
                                                        </h2>
                                                      </div>
                                                      <div className="text-xs font-mono text-[#827870] hidden sm:inline">
                                                        {isReelHovered ? 'PAUSED ON HOVER' : 'HOVER TO PAUSE'}
                                                      </div>
                                                    </div>

                                                    <div
                                                      ref={reelRef}
                                                      onMouseEnter={() => setIsReelHovered(true)}
                                                      onMouseLeave={() => setIsReelHovered(false)}
                                                      className="flex items-stretch gap-4 overflow-x-auto py-2 no-scrollbar"
                                                    >
                                                      {reelItems.map((item) => (
                                                        <div
                                                          key={item.id}
                                                          className={`w-64 sm:w-72 shrink-0 p-3.5 rounded-2xl bg-white border border-[#DDD4C8] shadow-md flex flex-col justify-between group hover:border-[#181513] transition-all ${item.color}`}
                                                        >
                                                          {item.type === 'photo' && (
                                                            <>
                                                              <div className="relative h-44 rounded-xl overflow-hidden bg-[#E8DFD6]">
                                                                <img
                                                                  src={item.src}
                                                                  alt={item.title}
                                                                  className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-300"
                                                                />
                                                                <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-[9px] font-mono text-white">
                                                                  {item.tag}
                                                                </div>
                                                              </div>
                                                              <div className="pt-2.5 flex items-center justify-between text-xs font-mono text-[#4A423D]">
                                                                <span className="font-bold text-[#181513]">{item.title}</span>
                                                                <span className="text-[10px] text-[#827870]">ARCHIVE</span>
                                                              </div>
                                                            </>
                                                          )}

                                                          {item.type === 'quote' && (
                                                            <div className="h-full flex flex-col justify-between p-4 bg-gradient-to-br from-[#FAF5F2] to-[#F5ECE8] rounded-xl">
                                                              <div className="text-[9px] font-mono uppercase tracking-widest text-[#C85A32] font-bold">
                                                                {item.tag}
                                                              </div>
                                                              <div className="font-serif italic text-sm text-[#181513] my-auto leading-relaxed">
                                                                {item.text}
                                                              </div>
                                                              <div className="text-[10px] font-mono text-[#827870] text-right font-bold">
                                                                — {item.author}
                                                              </div>
                                                            </div>
                                                          )}

                                                          {item.type === 'stat' && (
                                                            <div className="h-full flex flex-col justify-between p-4 bg-gradient-to-br from-[#D9F944]/30 to-[#D9F944]/10 rounded-xl">
                                                              <div className="text-[9px] font-mono uppercase tracking-widest text-[#2E6648] font-bold">
                                                                {item.tag}
                                                              </div>
                                                              <div className="font-display text-3xl font-black text-[#181513] my-auto">
                                                                {item.value}
                                                              </div>
                                                              <div className="text-xs text-[#181513] font-bold">
                                                                {item.sub}
                                                              </div>
                                                            </div>
                                                          )}
                                                        </div>
                                                      ))}
                                                    </div>
                                                  </section>

                                                  {/* =========================================================================
            PORTALS — ASYMMETRIC EDITORIAL VOLUMES (12-COL CONTENTS-PAGE GRID)
            ========================================================================= */}
                                                  <section className="pt-4 border-t border-[#DDD4C8] space-y-6">
                                                    {/* Section header */}
                                                    <div className="flex items-start justify-between gap-4">
                                                      <div className="space-y-1">
                                                        <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-[#C85A32] font-bold">
                                                          <span>08 VOLUMES</span>
                                                          <span className="w-px h-3 bg-[#DDD4C8]" />
                                                          <span>EXPLORE THE UNIVERSE</span>
                                                        </div>
                                                        <h2 className="font-display text-2xl font-bold tracking-tight">
                                                          All 8 Editorial Volumes
                                                        </h2>
                                                      </div>
                                                      <span className="shrink-0 text-[10px] font-mono px-2.5 py-1 border border-[#DDD4C8] text-[#827870] tracking-widest">
                                                        ALWAYS OPEN
                                                      </span>
                                                    </div>

                                                    {/* Asymmetric 12-col editorial grid — 2-col on mobile */}
                                                    <div
                                                      className="grid grid-cols-2 md:grid-cols-12 gap-0"
                                                      style={{ border: '1px solid rgba(32,32,30,0.12)' }}
                                                    >
                                                      {VOLUMES.map((vol) => (
                                                        <button
                                                          key={vol.id}
                                                          type="button"
                                                          onClick={() => onNavigate(vol.id)}
                                                          className={`
                  ${vol.colSpan} ${vol.minH} ${vol.bg} ${vol.text}
                  relative flex flex-col justify-between p-3.5 sm:p-6
                  rounded-none cursor-pointer text-left
                  transition-all duration-200 group
                  hover:brightness-[0.97]
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D9F944]
                `}
                                                          style={{
                                                            borderRight: '1px solid rgba(32,32,30,0.12)',
                                                            borderBottom: '1px solid rgba(32,32,30,0.12)',
                                                          }}
                                                        >
                                                          {/* Hover overlay */}
                                                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/[0.04] transition-colors duration-200 pointer-events-none" />

                                                          {/* Scale-on-hover wrapper */}
                                                            <div className="relative z-10 h-full flex flex-col justify-between gap-3 group-hover:scale-[1.01] transition-transform duration-200 origin-center">
                                                              {/* Top: oversized number + badge */}
                                                              <div className="flex items-start justify-between">
                                                                <span
                                                                  className="font-display font-bold leading-none select-none"
                                                                  style={{
                                                                    fontSize: 'clamp(1.75rem, 5vw, 4.5rem)',
                                                                    opacity: 0.18,
                                                                    color: 'currentColor',
                                                                    lineHeight: 1,
                                                                  }}
                                                                  aria-hidden="true"
                                                                >
                                                                  {vol.num}
                                                                </span>
                                                                {/* Category badge */}
                                                                <span
                                                                  className={`text-[9px] font-mono font-bold uppercase tracking-widest px-2 py-0.5 ${vol.badge}`}
                                                                >
                                                                  {vol.family}
                                                                </span>
                                                              </div>

                                                              {/* Bottom: title + desc + arrow */}
                                                              <div className="space-y-1.5">
                                                                <div className="font-display text-lg sm:text-xl font-bold leading-tight flex items-end justify-between gap-2">
                                                                  <span>{vol.title}</span>
                                                                  <ArrowUpRight
                                                                    size={16}
                                                                    className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity mb-0.5"
                                                                    style={{ color: vol.accent }}
                                                                  />
                                                                </div>
                                                                <p className="text-xs italic leading-relaxed opacity-70 line-clamp-2">
                                                                  {vol.desc}
                                                                </p>
                                                                {/* Fine hairline link row */}
                                                                <div
                                                                  className="pt-2 mt-1 text-[10px] font-mono font-bold tracking-widest opacity-50 group-hover:opacity-100 transition-opacity"
                                                                  style={{ borderTop: '1px solid rgba(0,0,0,0.15)' }}
                                                                >
                                                                  ENTER VOL. {vol.num} ↗
                                                                </div>
                                                              </div>
                                                            </div>
                                                        </button>
                                                      ))}
                                                    </div>
                                                  </section>
                                                </div>
                                              </div>
                                              );
};
