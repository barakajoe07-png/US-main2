import React, { useState, useMemo, useEffect } from 'react';
import {
  Newspaper,
  Sparkles,
  Quote,
  Heart,
  Plus,
  Search,
  Share2,
  Check,
  X,
  Volume2,
  Flame,
  Award,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  GazetteArticle,
  CoupleQuote,
  INITIAL_GAZETTE_ARTICLES,
  INITIAL_COUPLE_QUOTES,
  GAZETTE_STORAGE_KEY,
  QUOTES_STORAGE_KEY,
} from '../../utils/gazetteAndQuotes';
import { useUserIdentity } from '../../context/UserIdentityContext';
import { CoffeeRingSvg } from './PrintPrimitives';

export interface GazetteSectionProps {
  onOpenEditorAI?: () => void;
  serverArticles?: GazetteArticle[];
  serverQuotes?: CoupleQuote[];
}

const SPEAKER_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  'Mrs. Slappy': { bg: 'bg-[#8E3542]/10', text: 'text-[#8E3542]', border: 'border-l-4 border-l-[#8E3542]' },
  'Mr. Slappy': { bg: 'bg-[#2E6648]/10', text: 'text-[#2E6648]', border: 'border-l-4 border-l-[#2E6648]' },
  'Both': { bg: 'bg-[#C85A32]/10', text: 'text-[#C85A32]', border: 'border-l-4 border-l-[#C85A32]' },
  'Overheard at 2 AM': { bg: 'bg-[#2B50AA]/10', text: 'text-[#2B50AA]', border: 'border-l-4 border-l-[#2B50AA]' },
};

export const GazetteSection: React.FC<GazetteSectionProps> = ({
  onOpenEditorAI,
  serverArticles,
  serverQuotes,
}) => {
  const { identity, partner, profile } = useUserIdentity();
  const [articles, setArticles] = useState<GazetteArticle[]>(() => {
    if (serverArticles && serverArticles.length > 0) return serverArticles;
    try {
      const stored = localStorage.getItem(GAZETTE_STORAGE_KEY);
      if (stored) return JSON.parse(stored);
    } catch {}
    return INITIAL_GAZETTE_ARTICLES;
  });

  const [quotes, setQuotes] = useState<CoupleQuote[]>(() => {
    if (serverQuotes && serverQuotes.length > 0) return serverQuotes;
    try {
      const stored = localStorage.getItem(QUOTES_STORAGE_KEY);
      if (stored) return JSON.parse(stored);
    } catch {}
    return INITIAL_COUPLE_QUOTES;
  });

  useEffect(() => {
    if (serverArticles && serverArticles.length > 0) {
      setArticles(serverArticles);
    }
  }, [serverArticles]);

  useEffect(() => {
    if (serverQuotes && serverQuotes.length > 0) {
      setQuotes(serverQuotes);
    }
  }, [serverQuotes]);

  const [activeTab, setActiveTab] = useState<'gazette' | 'quotes'>('gazette');
  const [quoteSpeakerFilter, setQuoteSpeakerFilter] = useState<string>('all');
  const [quoteCategoryFilter, setQuoteCategoryFilter] = useState<string>('all');
  const [quoteSearch, setQuoteSearch] = useState<string>('');

  const [isSubmitQuoteOpen, setIsSubmitQuoteOpen] = useState(false);
  const [newQuoteText, setNewQuoteText] = useState('');
  const [newQuoteSpeaker, setNewQuoteSpeaker] = useState<CoupleQuote['speaker']>(identity);
  const [newQuoteContext, setNewQuoteContext] = useState('');
  const [newQuoteCategory, setNewQuoteCategory] = useState<CoupleQuote['category']>('chaos');

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isGeneratingEdition, setIsGeneratingEdition] = useState(false);

  const persistQuotes = (updated: CoupleQuote[]) => {
    setQuotes(updated);
    try {
      localStorage.setItem(QUOTES_STORAGE_KEY, JSON.stringify(updated));
    } catch {}
  };

  const persistArticles = (updated: GazetteArticle[]) => {
    setArticles(updated);
    try {
      localStorage.setItem(GAZETTE_STORAGE_KEY, JSON.stringify(updated));
    } catch {}
  };

  const handleUpvoteQuote = (quoteId: string) => {
    const updated = quotes.map((q) =>
      q.id === quoteId ? { ...q, upvotes: q.upvotes + 1 } : q
    );
    persistQuotes(updated);
    confetti({
      particleCount: 20,
      spread: 35,
      origin: { y: 0.7 },
      colors: ['#D9F944', '#8E3542', '#C85A32'],
    });
  };

  const handleCopyQuote = (q: CoupleQuote) => {
    navigator.clipboard.writeText(`${q.quote} — ${q.speaker} (${q.context})`);
    setCopiedId(q.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleAddQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuoteText.trim()) return;

    const newQ: CoupleQuote = {
      id: `q_${Date.now()}`,
      quote: newQuoteText.startsWith('“') ? newQuoteText.trim() : `“${newQuoteText.trim()}”`,
      speaker: newQuoteSpeaker,
      context: newQuoteContext.trim() || 'Recorded during official couple deliberations',
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      category: newQuoteCategory,
      upvotes: 1,
    };

    persistQuotes([newQ, ...quotes]);
    setIsSubmitQuoteOpen(false);
    setNewQuoteText('');
    setNewQuoteContext('');
  };

  const handleGenerateNewEdition = async () => {
    setIsGeneratingEdition(true);
    try {
      const res = await fetch('/api/ai/gazette-dispatch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          issueNumber: articles.length + 43,
          userRole: identity,
          publishToGazette: true,
        }),
      });
      const data = await res.json();
      if (data?.headline && data?.leadParagraph) {
        const generatedArticle: GazetteArticle = data.article || {
          id: `gaz_${Date.now()}`,
          volume: `VOL. XII · NO. ${articles.length + 43}`,
          issueDate: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).toUpperCase(),
          headline: data.headline,
          subhead: data.subhead || '',
          leadParagraph: data.leadParagraph,
          category: data.category || 'EDITORIAL',
          author: data.author || `Commissioned by ${identity}`,
          readTime: '2 min read',
          quoteSnippet: data.quoteSnippet || undefined,
        };
        persistArticles([generatedArticle, ...articles]);
        setIsGeneratingEdition(false);
        confetti({
          particleCount: 40,
          spread: 60,
          colors: ['#D9F944', '#181513', '#8E3542'],
        });
        return;
      }
    } catch {
      // Fallback below
    }

    const generatedArticle: GazetteArticle = {
      id: `gaz_${Date.now()}`,
      volume: `VOL. XII · NO. ${articles.length + 43}`,
      issueDate: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).toUpperCase(),
      headline: 'Exclusive: 5-Minute Warning Declared Scientifically Meaningless by Time Bureau',
      subhead: 'Atomic clocks fail to synchronize with departure timeline as another pair of earrings is auditioned.',
      leadParagraph:
        'In a joint inquiry published earlier this morning, the Department of Slappy Logistics concluded that the phrase "I am literally walking out the door" has no correlation with physical proximity to an exit.',
      category: 'INVESTIGATION',
      author: 'By Bureau of Temporal Relativity',
      readTime: '2 min read',
      quoteSnippet: '“Shoes are a concept, not a deadline.” — Anonymous',
    };
    persistArticles([generatedArticle, ...articles]);
    setIsGeneratingEdition(false);
    confetti({
      particleCount: 40,
      spread: 60,
      colors: ['#D9F944', '#181513', '#8E3542'],
    });
  };

  const filteredQuotes = useMemo(() => {
    return quotes.filter((q) => {
      if (quoteSpeakerFilter !== 'all' && q.speaker !== quoteSpeakerFilter) return false;
      if (quoteCategoryFilter !== 'all' && q.category !== quoteCategoryFilter) return false;
      if (quoteSearch.trim()) {
        const query = quoteSearch.toLowerCase();
        return (
          q.quote.toLowerCase().includes(query) ||
          q.context.toLowerCase().includes(query) ||
          q.speaker.toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [quotes, quoteSpeakerFilter, quoteCategoryFilter, quoteSearch]);

  const leadStory = articles[0] || INITIAL_GAZETTE_ARTICLES[0];
  const secondaryStories = articles.slice(1);

  return (
    <div className="relative min-h-screen bg-[#F8F6F0] text-[#181513] py-8 sm:py-12 overflow-hidden">
      {/* Background Decorative Color Accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -left-20 w-[450px] h-[450px] rounded-full opacity-15 blur-3xl"
        style={{ background: 'radial-gradient(circle, #E8982C 0%, #C85A32 50%, transparent 80%)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[40%] -right-24 w-[500px] h-[500px] rounded-full opacity-15 blur-3xl"
        style={{ background: 'radial-gradient(circle, #2E6648 0%, #8FA89B 60%, transparent 80%)' }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* =========================================================================
            HEADER & TOP SWITCHER
            ========================================================================= */}
        <div className="border-b border-[#DDD4C8] pb-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono tracking-widest uppercase px-2.5 py-0.5 rounded-full bg-[#181513] text-[#F8F6F0] font-bold">
                VOLUME 03 // THE GAZETTE
              </span>
              <span className="text-xs font-mono text-[#D94C36] tracking-widest uppercase font-bold px-2.5 py-0.5 rounded-full bg-[#D94C36]/10 border border-[#D94C36]/20">
                SATIRICAL JOURNALISM &amp; QUOTE ARCHIVE
              </span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#181513]">
              The Slappy Gazette
            </h1>
            <p className="text-sm text-[#4A423D] max-w-xl leading-relaxed">
              The only newspaper courageous enough to investigate living room temperature diplomacy, aux cord
              skirmishes, and 2:00 AM burger sprints.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center bg-[#FAF7EE] p-1 border border-[#141413]">
              <button
                type="button"
                onClick={() => setActiveTab('gazette')}
                className={`px-4 py-2 text-xs font-mono font-bold flex items-center gap-1.5 pressable cursor-pointer ${
                  activeTab === 'gazette'
                    ? 'bg-[#141413] text-[#D9F044]'
                    : 'text-[#4A423D] hover:text-[#141413] hover:bg-[#EFE9DA]'
                }`}
              >
                <Newspaper size={14} />
                <span>The Gazette</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('quotes')}
                className={`px-4 py-2 text-xs font-mono font-bold flex items-center gap-1.5 pressable cursor-pointer ${
                  activeTab === 'quotes'
                    ? 'bg-[#141413] text-[#D9F044]'
                    : 'text-[#4A423D] hover:text-[#141413] hover:bg-[#EFE9DA]'
                }`}
              >
                <Quote size={14} />
                <span>The Quote Department ({quotes.length})</span>
              </button>
            </div>
          </div>
        </div>

        {/* =========================================================================
            TAB 1: THE SLAPPY GAZETTE (AUTHENTIC BROADSHEET NEWSPRINT)
            ========================================================================= */}
        {activeTab === 'gazette' && (
          <div className="relative border-2 border-[#181513] bg-[#F7F3E8] shadow-2xl overflow-hidden">
            {/* Realistic Horizontal & Vertical Newspaper Fold Creases */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 newspaper-crease-h opacity-90" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 newspaper-crease-v opacity-85" />

            {/* Vintage Broadsheet Masthead Banner */}
            <div className="p-6 sm:p-8 border-b-2 border-[#181513] space-y-4 relative bg-[#FAF7EE]">
              <div className="pointer-events-none absolute right-4 top-4 text-[90px] font-display font-black text-black/5 select-none leading-none">
                SLAPPY
              </div>

              <div className="flex flex-wrap items-center justify-between border-b-2 border-[#181513] pb-2 text-[10px] font-mono uppercase tracking-widest text-[#4A423D] gap-2">
                <span className="font-bold text-[#2E6648]">WEATHER: 72° INSIDE LOFT · 100% CHANCE OF SNUGGLING</span>
                <span className="px-2 py-0.5 bg-[#C85A32] text-white font-bold">FINAL EDITION</span>
                <span>PRICE: ONE HUG &amp; CRISPY FRIES</span>
              </div>

              <div className="text-center py-2 space-y-1">
                <div className="font-serif italic text-xs tracking-widest text-[#8E3542] font-semibold">
                  “All the News That&apos;s Fit to Laugh At”
                </div>
                <h2 className="font-display text-4xl sm:text-6xl md:text-7xl font-black tracking-tight text-[#181513] uppercase ink-bleed">
                  THE SLAPPY GAZETTE
                </h2>
                <div className="text-[11px] font-mono tracking-widest text-[#4A423D] border-t border-b border-[#181513] py-1.5 mt-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold">EST. 2024 · VOL. XII NO. 42</span>
                  <span className="text-[#8E3542] font-bold">NAIROBI BUREAU // ARCHIVE EDITION</span>
                  <span>CIRCULATION: TWO (2) HUMANS</span>
                </div>
              </div>

              {/* Print New Edition Button */}
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={handleGenerateNewEdition}
                  disabled={isGeneratingEdition}
                  className="px-4 py-2 bg-[#171714] hover:bg-[#393832] text-[#F0EBDD] font-mono text-xs font-bold border border-[#171714] flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Newspaper size={13} className={isGeneratingEdition ? 'animate-spin' : ''} />
                  <span>
                    {isGeneratingEdition ? 'COMPOSING DISPATCH...' : 'PRINT FRESH DISPATCH'}
                  </span>
                </button>
              </div>
            </div>

            {/* Broadsheet Multi-Column Grid with 1px Vertical Rules */}
            <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#181513]">
              {/* Lead Feature Story (Left 8 Cols) */}
              <div className="lg:col-span-8 p-6 sm:p-8 space-y-6">
                <div className="space-y-3 border-b border-[#181513]/30 pb-5">
                  <div className="flex items-center gap-2 text-xs font-mono text-[#8E3542] font-bold">
                    <span className="px-2 py-0.5 bg-[#8E3542] text-white text-[10px]">
                      {leadStory.category}
                    </span>
                    <span>{leadStory.volume}</span>
                    <span>•</span>
                    <span>{leadStory.issueDate}</span>
                  </div>

                  <h3 className="font-display text-3xl sm:text-5xl font-black tracking-tight text-[#181513] leading-[1.03] ink-bleed">
                    {leadStory.headline}
                  </h3>

                  <p className="font-serif italic text-lg sm:text-xl text-[#4A423D] leading-snug">
                    {leadStory.subhead}
                  </p>
                </div>

                {/* True Multi-Column Justified Newsprint Body */}
                <div className="md:columns-2 gap-6 [column-rule:1px_solid_rgba(24,21,19,0.28)] text-sm sm:text-[15px] text-[#181513] leading-relaxed font-serif text-justify hyphens-auto ink-bleed">
                  <p className="first-letter:font-display first-letter:text-5xl first-letter:font-black first-letter:float-left first-letter:mr-2.5 first-letter:leading-[0.82] first-letter:text-[#8E3542]">
                    {leadStory.leadParagraph}
                  </p>
                  <p className="mt-3">
                    Sources inside the sanctuary confirmed that vinyl playback rates remain calibrated at seventy-two beats per minute while debate appeals remain permanently suspended in favor of birthday flower delivery and late-night hot pot rationing.
                  </p>
                </div>

                {leadStory.quoteSnippet && (
                  <div className="p-4 bg-[#EAE4F8]/70 border-y border-l-4 border-[#181513] border-l-[#8E3542] text-sm sm:text-base font-serif italic text-[#181513]">
                    {leadStory.quoteSnippet}
                  </div>
                )}

                <div className="flex items-center justify-between text-xs font-mono text-[#827870] pt-2 border-t border-[#181513]/30">
                  <span className="font-bold text-[#181513]">{leadStory.author}</span>
                  <span>{leadStory.readTime}</span>
                </div>
              </div>

              {/* Secondary Stories & Classifieds Column (Right 4 Cols) */}
              <div className="lg:col-span-4 divide-y divide-[#181513]">
                {secondaryStories.map((story) => (
                  <div key={story.id} className="p-5 sm:p-6 space-y-2.5 bg-[#FAF7EE]/60">
                    <div className="text-[10px] font-mono text-[#8E3542] font-bold uppercase tracking-wider">
                      {story.category} · {story.issueDate}
                    </div>
                    <h4 className="font-display text-xl font-bold text-[#181513] leading-snug ink-bleed">
                      {story.headline}
                    </h4>
                    <p className="text-xs text-[#4A423D] leading-relaxed font-serif text-justify hyphens-auto">
                      {story.subhead}
                    </p>
                    <div className="text-[10px] font-mono text-[#827870] pt-2 border-t border-[#181513]/20 flex justify-between font-bold">
                      <span>{story.author}</span>
                      <span>{story.readTime}</span>
                    </div>
                  </div>
                ))}

                {/* Classifieds Box + Realistic Coffee Cup Ring Stain */}
                <div className="relative p-6 bg-[#181513] text-[#FAF7F2] space-y-4 overflow-hidden">
                  <CoffeeRingSvg className="absolute -bottom-5 -right-5 w-32 h-32 opacity-70" />
                  <div className="text-[10px] font-mono tracking-widest uppercase text-[#D9F944] font-extrabold border-b border-white/20 pb-2 relative z-10">
                    CLASSIFIEDS &amp; NOTICE BOARD
                  </div>
                  <div className="space-y-3 text-xs font-mono text-white/90 relative z-10">
                    <p className="border-l-2 border-[#D9F944] pl-2.5">
                      <strong className="text-white">LOST:</strong> One gray oversized hoodie. Last seen on velvet couch. Finder gets rewarded with sweet soy milk.
                    </p>
                    <p className="border-l-2 border-[#C85A32] pl-2.5">
                      <strong className="text-white">WANTED:</strong> Candidate willing to scratch head while listening to side B of vinyl album.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 2: THE QUOTE DEPARTMENT (COLOR-CODED QUOTE TILES)
            ========================================================================= */}
        {activeTab === 'quotes' && (
          <div className="space-y-6">
            {/* Filter and Action Bar (Sharp Print Controls) */}
            <div className="p-4 sm:p-5 bg-[#FAF7EE] border-2 border-[#181513] flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-mono text-[#827870] uppercase tracking-wider font-bold">
                  SPEAKER:
                </span>
                {['all', 'Mrs. Slappy', 'Mr. Slappy', 'Both', 'Overheard at 2 AM'].map((spk) => (
                  <button
                    key={spk}
                    type="button"
                    onClick={() => setQuoteSpeakerFilter(spk)}
                    className={`px-3 py-1.5 text-xs font-mono font-bold pressable cursor-pointer border ${
                      quoteSpeakerFilter === spk
                        ? 'bg-[#181513] text-[#D9F044] border-[#181513]'
                        : 'bg-[#F8F6F0] text-[#4A423D] border-[#181513]/30 hover:border-[#181513]'
                    }`}
                  >
                    {spk}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className="relative flex-1 sm:flex-none">
                  <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#827870]" />
                  <input
                    type="text"
                    placeholder="Search quotes..."
                    value={quoteSearch}
                    onChange={(e) => setQuoteSearch(e.target.value)}
                    className="pl-8 pr-3 py-1.5 border border-[#181513] bg-white text-xs text-[#181513] focus:outline-none w-full sm:w-48"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setIsSubmitQuoteOpen(true)}
                  className="px-4 py-2 bg-[#8E3542] hover:bg-[#6c2832] text-white text-xs font-mono font-bold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 border border-[#181513]"
                >
                  <Plus size={13} />
                  <span>Submit Quote</span>
                </button>
              </div>
            </div>

            {/* Quotes Grid — Sharp Print Index Clippings */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredQuotes.map((q) => {
                const isCopied = copiedId === q.id;
                const spkMeta = SPEAKER_COLORS[q.speaker] || { bg: 'bg-[#181513]/10', text: 'text-[#181513]', border: 'border-l-4 border-l-[#181513]' };

                return (
                  <div
                    key={q.id}
                    className={`p-5 bg-[#FAF7EE] border border-[#181513] shadow-sm hover:shadow-lg transition-shadow duration-200 flex flex-col justify-between space-y-4 group ${spkMeta.border}`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-[10px] font-mono text-[#827870] border-b border-[#181513]/15 pb-2">
                        <span className={`uppercase font-bold px-2 py-0.5 rounded-full ${spkMeta.bg} ${spkMeta.text}`}>
                          {q.category}
                        </span>
                        <span>{q.date}</span>
                      </div>

                      <div className="font-display text-xl font-bold text-[#181513] leading-snug">
                        {q.quote}
                      </div>

                      <div className="text-xs text-[#4A423D] italic border-l-2 border-[#181513]/25 pl-3 py-0.5 font-serif">
                        {q.context}
                      </div>
                    </div>

                    <div className="pt-3 flex items-center justify-between border-t border-[#181513]/20 text-xs font-mono">
                      <span className={`font-bold ${spkMeta.text}`}>— {q.speaker}</span>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopyQuote(q)}
                          className="p-1.5 hover:bg-[#E5DECF] text-[#827870] hover:text-[#181513] transition-colors cursor-pointer"
                          aria-label="Copy quote"
                        >
                          {isCopied ? <Check size={14} className="text-[#10B981]" /> : <Share2 size={14} />}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpvoteQuote(q.id)}
                          className="flex items-center gap-1 px-2.5 py-1 bg-white border border-[#181513] text-[#8E3542] font-bold hover:bg-[#F3EFE6] transition-colors cursor-pointer"
                        >
                          <Heart size={12} fill="#8E3542" />
                          <span>{q.upvotes}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* =========================================================================
            SUBMIT QUOTE MODAL
            ========================================================================= */}
        {isSubmitQuoteOpen && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setIsSubmitQuoteOpen(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-md w-full bg-[#FAF7F2] border-2 border-[#141413] shadow-2xl p-6 sm:p-8 space-y-6 text-[#181513] dialog-enter"
            >
              <div className="flex items-center justify-between border-b border-[#141413]/25 pb-4">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-widest text-[#8E3542] font-bold">
                    THE QUOTE DEPARTMENT
                  </div>
                  <h3 className="font-display text-2xl font-bold">Submit Iconic Line</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsSubmitQuoteOpen(false)}
                  className="p-2 border border-[#141413]/20 text-[#827870] hover:text-[#181513] cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleAddQuote} className="space-y-4 text-xs font-mono">
                <div className="space-y-1">
                  <label className="text-[#827870] uppercase text-[10px] font-bold">What was said?</label>
                  <textarea
                    rows={3}
                    required
                    placeholder="e.g. “I wasn’t even mad, I was just right in advance.”"
                    value={newQuoteText}
                    onChange={(e) => setNewQuoteText(e.target.value)}
                    className="w-full px-3 py-2.5 border border-[#141413]/35 bg-white text-xs focus:outline-none focus:border-[#8E3542]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[#827870] uppercase text-[10px] font-bold">Attributed To</label>
                    <select
                      value={newQuoteSpeaker}
                      onChange={(e) => setNewQuoteSpeaker(e.target.value as any)}
                      className="w-full px-3 py-2 border border-[#141413]/35 bg-white text-xs font-bold focus:outline-none"
                    >
                      <option value="Mrs. Slappy">Mrs. Slappy</option>
                      <option value="Mr. Slappy">Mr. Slappy</option>
                      <option value="Both">Both</option>
                      <option value="Overheard at 2 AM">Overheard at 2 AM</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[#827870] uppercase text-[10px] font-bold">Category</label>
                    <select
                      value={newQuoteCategory}
                      onChange={(e) => setNewQuoteCategory(e.target.value as any)}
                      className="w-full px-3 py-2 border border-[#141413]/35 bg-white text-xs font-bold focus:outline-none"
                    >
                      <option value="chaos">Chaos</option>
                      <option value="late_night">Late Night</option>
                      <option value="argument">Argument</option>
                      <option value="food">Food</option>
                      <option value="romance">Romance</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[#827870] uppercase text-[10px] font-bold">Context / Situation</label>
                  <input
                    type="text"
                    placeholder="e.g. In the car 15 minutes after missing our turn"
                    value={newQuoteContext}
                    onChange={(e) => setNewQuoteContext(e.target.value)}
                    className="w-full px-3 py-2.5 border border-[#141413]/35 bg-white text-xs focus:outline-none focus:border-[#8E3542]"
                  />
                </div>

                <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#141413]/25">
                  <button
                    type="button"
                    onClick={() => setIsSubmitQuoteOpen(false)}
                    className="px-4 py-2 border border-[#141413]/30 hover:bg-white text-xs font-mono font-bold cursor-pointer pressable"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-[#141413] hover:bg-[#8E3542] text-white text-xs font-mono font-bold cursor-pointer shadow-md pressable"
                  >
                    Preserve in Archive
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
