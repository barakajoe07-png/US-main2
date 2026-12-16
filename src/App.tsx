import React, { useState, useEffect, useCallback, useMemo, Suspense, lazy } from 'react';
import { SiteHeader, EditorialSectionId } from './components/editorial/SiteHeader';
import { LivingGridHome } from './components/editorial/LivingGridHome';
import { NowPlayingDock } from './components/editorial/NowPlayingDock';
import { GlobalPrintChrome } from './components/editorial/PrintPrimitives';
import { PageTurnTransition } from './components/editorial/PageTurnTransition';
import { SignInGate } from './components/editorial/SignInGate';
import { useUserIdentity } from './context/UserIdentityContext';
import type { CustomEditorialSectionClient } from './components/editorial/CustomSectionView';
import type { GazetteArticle, CoupleQuote } from './utils/gazetteAndQuotes';

const MemoryArchiveSection = lazy(() =>
  import('./components/editorial/MemoryArchiveSection').then((m) => ({ default: m.MemoryArchiveSection }))
);
const SoundtrackSection = lazy(() =>
  import('./components/editorial/SoundtrackSection').then((m) => ({ default: m.SoundtrackSection }))
);
const GazetteSection = lazy(() =>
  import('./components/editorial/GazetteSection').then((m) => ({ default: m.GazetteSection }))
);
const LettersSection = lazy(() =>
  import('./components/editorial/LettersSection').then((m) => ({ default: m.LettersSection }))
);
const AtlasSection = lazy(() =>
  import('./components/editorial/AtlasSection').then((m) => ({ default: m.AtlasSection }))
);
const PlaygroundSection = lazy(() =>
  import('./components/editorial/PlaygroundSection').then((m) => ({ default: m.PlaygroundSection }))
);
const AboutUsSection = lazy(() =>
  import('./components/editorial/AboutUsSection').then((m) => ({ default: m.AboutUsSection }))
);
const AdminDashboardSection = lazy(() =>
  import('./components/editorial/AdminDashboardSection').then((m) => ({ default: m.AdminDashboardSection }))
);
const CustomSectionView = lazy(() =>
  import('./components/editorial/CustomSectionView').then((m) => ({ default: m.CustomSectionView }))
);
const TheEditorModal = lazy(() =>
  import('./components/editorial/TheEditorModal').then((m) => ({ default: m.TheEditorModal }))
);
const CoupleCommModal = lazy(() =>
  import('./components/editorial/CoupleCommModal').then((m) => ({ default: m.CoupleCommModal }))
);
import { coupleCommEngine } from './utils/coupleComm';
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
  const hash = window.location.hash.replace(/^#\/?/, '');
  const candidate = rawSec || hash;
  const validSections: EditorialSectionId[] = [
    'index',
    'archive',
    'sound',
    'gazette',
    'letters',
    'atlas',
    'playground',
    'about',
    'admin',
  ];
  if (candidate && (validSections.includes(candidate as EditorialSectionId) || candidate.startsWith('custom_'))) {
    return candidate as EditorialSectionId;
  }
  // Backwards compatibility with previous URLs
  if (candidate === 'lounge') return 'index';
  if (candidate === 'memories') return 'archive';
  if (candidate === 'music') return 'sound';
  if (candidate === 'games' || candidate === 'pixel') return 'playground';
  return 'index';
}

export default function App() {
  const { user, isSyncActive } = useFirebase();
  const { isAuthenticated, authLoading, isAdmin } = useUserIdentity();
  const initialSection = useMemo(() => parseInitialNavigation(), []);

  const [activeSection, setActiveSection] = useState<EditorialSectionId>(initialSection);
  const [isEditorModalOpen, setIsEditorModalOpen] = useState(false);
  const [isCommModalOpen, setIsCommModalOpen] = useState(false);

  const [serverGazetteArticles, setServerGazetteArticles] = useState<GazetteArticle[] | undefined>(undefined);
  const [serverCoupleQuotes, setServerCoupleQuotes] = useState<CoupleQuote[] | undefined>(undefined);
  const [customSections, setCustomSections] = useState<CustomEditorialSectionClient[]>([]);

  // Auto-open modal when an incoming call arrives
  useEffect(() => {
    const unsub = coupleCommEngine.onCallState((state) => {
      if (state.status === 'incoming_ringing') {
        setIsCommModalOpen(true);
      }
    });
    return () => {
      unsub();
    };
  }, []);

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

  // Sync shared memories, gazette dispatches & custom UI sections from persistent disk store
  const refreshUniverseFromServer = useCallback(async () => {
    try {
      const res = await fetch('/api/universe-sync');
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.memories) && data.memories.length > 0) {
        setMemories(normalizeStoredMemories(data.memories));
      }
      if (Array.isArray(data.gazetteArticles)) {
        setServerGazetteArticles(data.gazetteArticles);
      }
      if (Array.isArray(data.coupleQuotes)) {
        setServerCoupleQuotes(data.coupleQuotes);
      }
      if (Array.isArray(data.customSections)) {
        setCustomSections(data.customSections);
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    refreshUniverseFromServer();
    coupleCommEngine.connect();
    const unsubUniverse = coupleCommEngine.onUniverseUpdate(() => {
      refreshUniverseFromServer();
    });
    return () => {
      unsubUniverse();
    };
  }, [isAuthenticated, refreshUniverseFromServer]);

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

  // Navigation handler with URL searchParams synchronization
  const handleNavigate = useCallback((section: EditorialSectionId) => {
    setActiveSection(section);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      try {
        const url = new URL(window.location.href);
        url.searchParams.set('section', section);
        window.history.pushState({ section }, '', url.toString());
      } catch {}
    }
  }, []);

  // Handle browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      setActiveSection(parseInitialNavigation());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Auth Loading / Sign-In Gate
  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F3EFE6] text-[#141413] px-6 text-center space-y-3">
        <div className="w-8 h-8 border-2 border-[#141413] border-t-[#A84735] rounded-full animate-spin" />
        <div className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#5E5A50]">
          OPENING PRIVATE PRESS ARCHIVE…
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <SignInGate />;
  }

  const activeCustomSection =
    typeof activeSection === 'string' && activeSection.startsWith('custom_')
      ? customSections.find((cs) => cs.id === activeSection)
      : undefined;

  return (
    <div className="min-h-screen flex flex-col bg-[#F3EFE6] text-[#171714] font-sans selection:bg-[#D9F044] selection:text-[#171714] pb-32 sm:pb-28 overflow-x-clip">
      {/* Global Cotton Paper Grain, Binding Spine Shadow & Registration Marks */}
      <GlobalPrintChrome />

      {/* Real-time WebGL Page-Curl Shader Transition */}
      <PageTurnTransition triggerKey={activeSection} />

      {/* Editorial Header */}
      <SiteHeader
        activeSection={activeSection}
        onSelectSection={handleNavigate}
        isPlayingMusic={isPlayingMusic}
        onToggleMusic={handleToggleMusic}
        currentTrackTitle={currentTrack.title}
        onOpenEditorAI={() => setIsEditorModalOpen(true)}
        onOpenComm={() => setIsCommModalOpen(true)}
        customSections={customSections}
      />

      {/* Main Section Canvas */}
      <main className="flex-1 lg:pl-5 xl:pr-5">
        {activeSection === 'index' && (
          <LivingGridHome
            onNavigate={handleNavigate}
            memories={memories}
            currentTrack={currentTrack}
            isPlayingMusic={isPlayingMusic}
            onToggleMusic={handleToggleMusic}
            onOpenMemoryLightbox={() => handleNavigate('archive')}
            onOpenComm={() => setIsCommModalOpen(true)}
          />
        )}

        <Suspense
          fallback={
            <div className="min-h-[60vh] flex flex-col items-center justify-center bg-[#F3EFE6] px-6 py-20 text-center space-y-2">
              <div className="w-8 h-8 border-2 border-[#141413] border-t-[#A84735] rounded-full animate-spin" />
              <div className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#77766f]">
                TURNING PRINT PLATE…
              </div>
            </div>
          }
        >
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
            <GazetteSection
              onOpenEditorAI={() => setIsEditorModalOpen(true)}
              serverArticles={serverGazetteArticles}
              serverQuotes={serverCoupleQuotes}
            />
          )}

          {activeSection === 'letters' && (
            <LettersSection onPlayTrack={handleSelectTrack} />
          )}

          {activeSection === 'atlas' && <AtlasSection />}

          {activeSection === 'playground' && (
            <PlaygroundSection onPlayTrack={handleSelectTrack} />
          )}

          {activeSection === 'about' && <AboutUsSection />}

          {activeSection === 'admin' && isAdmin && (
            <AdminDashboardSection
              memories={memories}
              customSections={customSections}
              onRefreshUniverse={refreshUniverseFromServer}
              onNavigateSection={(sec) => handleNavigate(sec as EditorialSectionId)}
            />
          )}

          {activeCustomSection && (
            <CustomSectionView
              section={activeCustomSection}
              memories={memories}
              onNavigateArchive={() => handleNavigate('archive')}
            />
          )}
        </Suspense>
      </main>

      {/* Persistent Audio Mini-Player Dock */}
      <NowPlayingDock
        currentTrack={currentTrack}
        isPlayingMusic={isPlayingMusic}
        onToggleMusic={handleToggleMusic}
        onSelectTrack={handleSelectTrack}
        onOpenSoundSection={() => handleNavigate('sound')}
      />

      {/* Lazy Secondary Modals */}
      <Suspense fallback={null}>
        {isEditorModalOpen && (
          <TheEditorModal
            isOpen={isEditorModalOpen}
            onClose={() => setIsEditorModalOpen(false)}
            memories={memories}
            onSelectMemory={() => handleNavigate('archive')}
          />
        )}

        {isCommModalOpen && (
          <CoupleCommModal
            isOpen={isCommModalOpen}
            onClose={() => setIsCommModalOpen(false)}
            onNavigateSection={(sec) => handleNavigate(sec as EditorialSectionId)}
          />
        )}
      </Suspense>

      {/* Architectural Editorial Footer */}
      <footer className="border-t border-[#141413]/25 bg-[#E5DECF]/55 py-8 sm:py-10 px-4 sm:px-8 text-[10px] sm:text-xs font-mono text-[#77766f]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1">
            <span className="font-bold text-[#141413]">MR. &amp; MRS. SLAPPY</span>
            <span>// SLAPPY&apos;S INDEX® VOL. 01</span>
            <span>// ISSUE 08</span>
          </div>

          <div className="text-center sm:text-right text-[#33312B] tracking-[0.14em] uppercase text-[9px] sm:text-[10px]">
            PRINTED IN NAIROBI · FOREVER EDITION · TWO HUMANS
          </div>
        </div>
      </footer>
    </div>
  );
}
