import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { SiteHeader, EditorialSectionId } from './components/editorial/SiteHeader';
import { LivingGridHome } from './components/editorial/LivingGridHome';
import { MemoryArchiveSection } from './components/editorial/MemoryArchiveSection';
import { SoundtrackSection } from './components/editorial/SoundtrackSection';
import { GazetteSection } from './components/editorial/GazetteSection';
import { LettersSection } from './components/editorial/LettersSection';
import { AtlasSection } from './components/editorial/AtlasSection';
import { PlaygroundSection } from './components/editorial/PlaygroundSection';
import { AboutUsSection } from './components/editorial/AboutUsSection';
import { NowPlayingDock } from './components/editorial/NowPlayingDock';
import { TheEditorModal } from './components/editorial/TheEditorModal';
import { audioEngine, PLAYLIST, TrackInfo } from './utils/audioEngine';
import {
  PolaroidMemory,
  POLAROID_STORAGE_KEY,
  DEFAULT_POLAROID_MEMORIES,
  normalizeStoredMemories,
} from './utils/polaroidMemories';
import { useFirebase } from './components/FirebaseProvider';
import { subscribeUserMemories } from './firebase';

function parseInitialNavigation(): EditorialSectionId {
  if (typeof window === 'undefined') return 'index';
  const params = new URLSearchParams(window.location.search);
  const rawSec = params.get('section');
  const validSections: EditorialSectionId[] = [
    'index',
    'archive',
    'sound',
    'gazette',
    'letters',
    'atlas',
    'playground',
    'about',
  ];
  if (rawSec && validSections.includes(rawSec as EditorialSectionId)) {
    return rawSec as EditorialSectionId;
  }
  // Backwards compatibility with previous URLs
  if (rawSec === 'lounge') return 'index';
  if (rawSec === 'memories') return 'archive';
  if (rawSec === 'music') return 'sound';
  if (rawSec === 'games' || rawSec === 'pixel') return 'playground';
  return 'index';
}

export default function App() {
  const { user, isSyncActive } = useFirebase();
  const initialSection = useMemo(() => parseInitialNavigation(), []);

  const [activeSection, setActiveSection] = useState<EditorialSectionId>(initialSection);
  const [isEditorModalOpen, setIsEditorModalOpen] = useState(false);

  // Shared Memories State (LocalStorage + Cloud Sync)
  const [memories, setMemories] = useState<PolaroidMemory[]>(() => {
    try {
      const stored = localStorage.getItem(POLAROID_STORAGE_KEY);
      if (stored) return normalizeStoredMemories(JSON.parse(stored));
    } catch {}
    return DEFAULT_POLAROID_MEMORIES.map((m) => ({
      ...m,
      comments: [...(m.comments || [])],
    }));
  });

  useEffect(() => {
    try {
      localStorage.setItem(POLAROID_STORAGE_KEY, JSON.stringify(memories));
    } catch {}
  }, [memories]);

  useEffect(() => {
    if (!isSyncActive || !user) return;
    const unsub = subscribeUserMemories(
      user.uid,
      (cloudMemories) => {
        if (cloudMemories.length > 0) setMemories(cloudMemories);
      },
      (err) => console.warn('Memories cloud sync notice:', err.message)
    );
    return () => unsub();
  }, [isSyncActive, user]);

  // Music State (Procedural Web Audio Engine)
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [currentTrack, setCurrentTrack] = useState<TrackInfo>(PLAYLIST[0]);

  const handleToggleMusic = useCallback(() => {
    const playing = audioEngine.togglePlay();
    setIsPlayingMusic(playing);
  }, []);

  const handleSelectTrack = useCallback((trackId: string) => {
    audioEngine.playTrack(trackId);
    setIsPlayingMusic(true);
    const tr = PLAYLIST.find((t) => t.id === trackId) || PLAYLIST[0];
    setCurrentTrack(tr);
  }, []);

  // Navigation handler
  const handleNavigate = useCallback((section: EditorialSectionId) => {
    setActiveSection(section);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F4EE] text-[#1F1B18] font-sans selection:bg-[#D9F944] selection:text-[#1F1B18]">
      {/* Editorial Header */}
      <SiteHeader
        activeSection={activeSection}
        onSelectSection={handleNavigate}
        isPlayingMusic={isPlayingMusic}
        onToggleMusic={handleToggleMusic}
        currentTrackTitle={currentTrack.title}
        onOpenEditorAI={() => setIsEditorModalOpen(true)}
      />

      {/* Main Section Canvas */}
      <main className="flex-1">
        {activeSection === 'index' && (
          <LivingGridHome
            onNavigate={handleNavigate}
            memories={memories}
            currentTrack={currentTrack}
            isPlayingMusic={isPlayingMusic}
            onToggleMusic={handleToggleMusic}
            onOpenMemoryLightbox={() => handleNavigate('archive')}
          />
        )}

        {activeSection === 'archive' && (
          <MemoryArchiveSection
            memories={memories}
            onChangeMemories={setMemories}
            onPlayTrack={handleSelectTrack}
          />
        )}

        {activeSection === 'sound' && (
          <SoundtrackSection
            currentTrack={currentTrack}
            isPlayingMusic={isPlayingMusic}
            onToggleMusic={handleToggleMusic}
            onSelectTrack={handleSelectTrack}
          />
        )}

        {activeSection === 'gazette' && (
          <GazetteSection onOpenEditorAI={() => setIsEditorModalOpen(true)} />
        )}

        {activeSection === 'letters' && (
          <LettersSection onPlayTrack={handleSelectTrack} />
        )}

        {activeSection === 'atlas' && <AtlasSection />}

        {activeSection === 'playground' && (
          <PlaygroundSection onPlayTrack={handleSelectTrack} />
        )}

        {activeSection === 'about' && <AboutUsSection />}
      </main>

      {/* Persistent Audio Mini-Player Dock */}
      <NowPlayingDock
        currentTrack={currentTrack}
        isPlayingMusic={isPlayingMusic}
        onToggleMusic={handleToggleMusic}
        onSelectTrack={handleSelectTrack}
        onOpenSoundSection={() => handleNavigate('sound')}
      />

      {/* "The Editor" AI Intelligence Modal */}
      <TheEditorModal
        isOpen={isEditorModalOpen}
        onClose={() => setIsEditorModalOpen(false)}
        memories={memories}
        onSelectMemory={() => handleNavigate('archive')}
      />

      {/* Architectural Editorial Footer */}
      <footer className="border-t border-[#E3D9D0] bg-[#FAF7F2] py-10 px-4 sm:px-8 text-xs font-mono text-[#8A8078]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-bold text-[#1F1B18]">MR. &amp; MRS. SLAPPY</span>
            <span>// SLAPPY&apos;S INDEX® VOL. 001</span>
            <span>// ALWAYS OPEN</span>
          </div>

          <div className="text-center sm:text-right text-[#5C534D]">
            A calm, beautifully composed canvas with unexpected things happening inside it.
          </div>
        </div>
      </footer>
    </div>
  );
}
