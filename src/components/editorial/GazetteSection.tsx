import React, { useState, useMemo } from 'react';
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

export interface GazetteSectionProps {
  onOpenEditorAI?: () => void;
}

const SPEAKER_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  'Mrs. Slappy': { bg: 'bg-[#8E3542]/10', text: 'text-[#8E3542]', border: 'border-l-4 border-l-[#8E3542]' },
  'Mr. Slappy': { bg: 'bg-[#2E6648]/10', text: 'text-[#2E6648]', border: 'border-l-4 border-l-[#2E6648]' },
  'Both': { bg: 'bg-[#C85A32]/10', text: 'text-[#C85A32]', border: 'border-l-4 border-l-[#C85A32]' },
  'Overheard at 2 AM': { bg: 'bg-[#2B50AA]/10', text: 'text-[#2B50AA]', border: 'border-l-4 border-l-[#2B50AA]' },
};

export const GazetteSection: React.FC<GazetteSectionProps> = ({ onOpenEditorAI }) => {
  const [articles, setArticles] = useState<GazetteArticle[]>(() => {
    try {
      const stored = localStorage.getItem(GAZETTE_STORAGE_KEY);
      if (stored) return JSON.parse(stored);
    } catch {}
    return INITIAL_GAZETTE_ARTICLES;
  });

  const [quotes, setQuotes] = useState<CoupleQuote[]>(() => {
    try {
      const stored = localStorage.getItem(QUOTES_STORAGE_KEY);
      if (stored) return JSON.parse(stored);
    } catch {}
    return INITIAL_COUPLE_QUOTES;
  });

  const [activeTab, setActiveTab] = useState<'gazette' | 'quotes'>('gazette');
  const [quoteSpeakerFilter, setQuoteSpeakerFilter] = useState<string>('all');
  const [quoteCategoryFilter, setQuoteCategoryFilter] = useState<string>('all');
  const [quoteSearch, setQuoteSearch] = useState<string>('');

  const [isSubmitQuoteOpen, setIsSubmitQuoteOpen] = useState(false);
  const [newQuoteText, setNewQuoteText] = useState('');
  const [newQuoteSpeaker, setNewQuoteSpeaker] = useState<CoupleQuote['speaker']>('Mrs. Slappy');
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
    setTimeout(() => {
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
    }, 1200);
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
                VOLUME 04 // EDITORIAL
              </span>
              <span className="text-xs font-mono text-[#8E3542] tracking-widest uppercase font-bold px-2.5 py-0.5 rounded-full bg-[#8E3542]/10 border border-[#8E3542]/20">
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
            <div className="flex items-center bg-white/70 backdrop-blur-md p-1 rounded-xl border border-[#DDD4C8] shadow-sm">
              <button
                type="button"
                onClick={() => setActiveTab('gazette')}
                className={`px-4 py-2 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'gazette'
                    ? 'bg-[#181513] text-[#FAF7F2] shadow-md'
                    : 'text-[#6B615A] hover:text-[#181513] hover:bg-[#F2ECE4]'
                }`}
              >
                <Newspaper size={14} />
                <span>The Gazette</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('quotes')}
                className={`px-4 py-2 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'quotes'
                    ? 'bg-[#181513] text-[#FAF7F2] shadow-md'
                    : 'text-[#6B615A] hover:text-[#181513] hover:bg-[#F2ECE4]'
                }`}
              >
                <Quote size={14} />
                <span>The Quote Department ({quotes.length})</span>
              </button>
            </div>
          </div>
        </div>

        {/* =========================================================================
            TAB 1: THE SLAPPY GAZETTE (COLORFUL BROADSHEET)
            ========================================================================= */}
        {activeTab === 'gazette' && (
          <div className="space-y-8">
            {/* Vintage Broadsheet Masthead Banner with Forest Green & Burgundy Accents */}
            <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-[#181513] shadow-xl space-y-4 relative overflow-hidden">
              {/* Background watermark */}
              <div className="pointer-events-none absolute right-4 top-4 text-[90px] font-display font-black text-black/5 select-none leading-none">
                SLAPPY
              </div>

              <div className="flex flex-wrap items-center justify-between border-b-2 border-[#181513] pb-2 text-[10px] font-mono uppercase tracking-widest text-[#4A423D] gap-2">
                <span className="font-bold text-[#2E6648]">WEATHER: 72° INSIDE LOFT · 100% CHANCE OF SNUGGLING</span>
                <span className="px-2 py-0.5 rounded bg-[#C85A32] text-white font-bold">FINAL EDITION</span>
                <span>PRICE: ONE HUG &amp; CRISPY FRIES</span>
              </div>

              <div className="text-center py-2 space-y-1">
                <div className="font-serif italic text-xs tracking-widest text-[#8E3542] font-semibold">
                  “All the News That&apos;s Fit to Laugh At”
                </div>
                <h2 className="font-display text-4xl sm:text-6xl md:text-7xl font-black tracking-tight text-[#181513] uppercase">
                  THE SLAPPY GAZETTE
                </h2>
                <div className="text-[11px] font-mono tracking-widest text-[#4A423D] border-t border-b border-[#181513] py-1.5 mt-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold">EST. 2024 · VOL. XII NO. 42</span>
                  <span className="text-[#8E3542] font-bold">ALWAYS OPEN // ARCHIVE BUREAU</span>
                  <span>CIRCULATION: TWO (2) HUMANS</span>
                </div>
              </div>

              {/* Generate New Issue Button */}
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={handleGenerateNewEdition}
                  disabled={isGeneratingEdition}
                  className="px-5 py-2.5 rounded-full bg-[#D9F944] hover:bg-[#cbf02e] text-[#181513] font-mono text-xs font-bold border border-[#bce41c] flex items-center gap-2 transition-transform hover:scale-105 cursor-pointer shadow-md"
                >
                  <Sparkles size={14} className={isGeneratingEdition ? 'animate-spin' : ''} />
                  <span>
                    {isGeneratingEdition ? 'AI EDITOR WRITING...' : 'GENERATE NEW EDITION WITH AI'}
                  </span>
                </button>
              </div>
            </div>

            {/* Front Page Grid Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Lead Feature Story (Left 8 Cols) */}
              <div className="lg:col-span-8 p-6 sm:p-8 rounded-3xl bg-white border border-[#DDD4C8] shadow-md space-y-6 border-t-8 border-t-[#8E3542]">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-mono text-[#8E3542] font-bold">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#8E3542] text-white text-[10px]">
                      {leadStory.category}
                    </span>
                    <span>{leadStory.volume}</span>
                    <span>•</span>
                    <span>{leadStory.issueDate}</span>
                  </div>

                  <h3 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#181513] leading-[1.08]">
                    {leadStory.headline}
                  </h3>

                  <p className="font-serif italic text-lg sm:text-xl text-[#4A423D] leading-snug">
                    {leadStory.subhead}
                  </p>
                </div>

                <div className="border-t border-b border-[#DDD4C8] py-4 text-sm sm:text-base text-[#181513] leading-relaxed font-serif space-y-4">
                  <p className="first-letter:font-display first-letter:text-5xl first-letter:font-bold first-letter:float-left first-letter:mr-3 first-letter:leading-none first-letter:text-[#8E3542]">
                    {leadStory.leadParagraph}
                  </p>
                </div>

                {leadStory.quoteSnippet && (
                  <div className="p-5 rounded-2xl bg-[#EAE4F8] border-l-4 border-l-[#8E3542] text-sm sm:text-base font-serif italic text-[#181513] shadow-xs">
                    {leadStory.quoteSnippet}
                  </div>
                )}

                <div className="flex items-center justify-between text-xs font-mono text-[#827870] pt-2">
                  <span className="font-bold text-[#181513]">{leadStory.author}</span>
                  <span>{leadStory.readTime}</span>
                </div>
              </div>

              {/* Secondary Stories & Classifieds Column (Right 4 Cols) */}
              <div className="lg:col-span-4 space-y-6">
                {secondaryStories.map((story, idx) => {
                  const borderCol = idx % 2 === 0 ? 'border-l-4 border-l-[#2E6648]' : 'border-l-4 border-l-[#C85A32]';
                  return (
                    <div
                      key={story.id}
                      className={`p-5 rounded-2xl bg-white border border-[#DDD4C8] shadow-md space-y-3 ${borderCol}`}
                    >
                      <div className="text-[10px] font-mono text-[#8E3542] font-bold uppercase">
                        {story.category} · {story.issueDate}
                      </div>
                      <h4 className="font-display text-xl font-bold text-[#181513] leading-snug">
                        {story.headline}
                      </h4>
                      <p className="text-xs text-[#4A423D] line-clamp-3 leading-relaxed font-sans">
                        {story.subhead}
                      </p>
                      <div className="text-[10px] font-mono text-[#827870] pt-2 border-t border-[#DDD4C8] flex justify-between font-bold">
                        <span>{story.author}</span>
                        <span>{story.readTime}</span>
                      </div>
                    </div>
                  );
                })}

                {/* Classifieds Box */}
                <div className="p-6 rounded-2xl bg-gradient-to-br from-[#181513] to-[#25221F] text-[#FAF7F2] border border-[#3A3530] shadow-xl space-y-4">
                  <div className="text-[10px] font-mono tracking-widest uppercase text-[#D9F944] font-extrabold border-b border-white/20 pb-2">
                    CLASSIFIEDS &amp; NOTICE BOARD
                  </div>
                  <div className="space-y-3 text-xs font-mono text-white/90">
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
            {/* Filter and Action Bar */}
            <div className="p-5 rounded-2xl bg-white border border-[#DDD4C8] shadow-sm flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-mono text-[#827870] uppercase tracking-wider font-bold">
                  SPEAKER:
                </span>
                {['all', 'Mrs. Slappy', 'Mr. Slappy', 'Both', 'Overheard at 2 AM'].map((spk) => (
                  <button
                    key={spk}
                    type="button"
                    onClick={() => setQuoteSpeakerFilter(spk)}
                    className={`px-3 py-1.5 rounded-full text-xs font-mono font-bold transition-all cursor-pointer ${
                      quoteSpeakerFilter === spk
                        ? 'bg-[#181513] text-[#FAF7F2] shadow-sm scale-105'
                        : 'bg-[#F8F6F0] text-[#4A423D] border border-[#DDD4C8] hover:text-[#181513]'
                    }`}
                  >
                    {spk}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#827870]" />
                  <input
                    type="text"
                    placeholder="Search quotes..."
                    value={quoteSearch}
                    onChange={(e) => setQuoteSearch(e.target.value)}
                    className="pl-8 pr-3 py-1.5 rounded-xl border border-[#D5C9BE] bg-white text-xs text-[#181513] focus:outline-none focus:border-[#8E3542] w-36 sm:w-48"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setIsSubmitQuoteOpen(true)}
                  className="px-4 py-2 rounded-xl bg-[#8E3542] hover:bg-[#6c2832] text-white text-xs font-mono font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
                >
                  <Plus size={13} />
                  <span>Submit Quote</span>
                </button>
              </div>
            </div>

            {/* Quotes Grid with Custom Speaker Color Identity */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredQuotes.map((q) => {
                const isCopied = copiedId === q.id;
                const spkMeta = SPEAKER_COLORS[q.speaker] || { bg: 'bg-[#181513]/10', text: 'text-[#181513]', border: 'border-l-4 border-l-[#181513]' };

                return (
                  <div
                    key={q.id}
                    className={`p-6 rounded-2xl bg-white border border-[#DDD4C8] shadow-md hover:border-[#181513] transition-all flex flex-col justify-between space-y-4 group ${spkMeta.border}`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-[10px] font-mono text-[#827870]">
                        <span className={`uppercase font-bold px-2 py-0.5 rounded-full ${spkMeta.bg} ${spkMeta.text}`}>
                          {q.category}
                        </span>
                        <span>{q.date}</span>
                      </div>

                      <div className="font-display text-xl font-bold text-[#181513] leading-snug">
                        {q.quote}
                      </div>

                      <div className="text-xs text-[#4A423D] italic border-l-2 border-[#DDD4C8] pl-3 py-0.5">
                        {q.context}
                      </div>
                    </div>

                    <div className="pt-3 flex items-center justify-between border-t border-[#DDD4C8]/60 text-xs font-mono">
                      <span className={`font-bold ${spkMeta.text}`}>— {q.speaker}</span>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopyQuote(q)}
                          className="p-1.5 rounded-lg hover:bg-[#F2ECE4] text-[#827870] hover:text-[#181513] transition-colors cursor-pointer"
                          title="Copy quote card"
                        >
                          {isCopied ? <Check size={14} className="text-[#10B981]" /> : <Share2 size={14} />}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpvoteQuote(q.id)}
                          className="flex items-center gap-1 px-3 py-1 rounded-full bg-[#FAF7F2] border border-[#DDD4C8] text-[#8E3542] font-bold hover:bg-white transition-colors cursor-pointer shadow-xs"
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
              className="max-w-md w-full bg-[#FAF7F2] rounded-3xl border border-[#D5C9BE] shadow-2xl p-6 sm:p-8 space-y-6 text-[#181513]"
            >
              <div className="flex items-center justify-between border-b border-[#DDD4C8] pb-4">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-widest text-[#8E3542] font-bold">
                    THE QUOTE DEPARTMENT
                  </div>
                  <h3 className="font-display text-2xl font-bold">Submit Iconic Line</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsSubmitQuoteOpen(false)}
                  className="p-1.5 rounded-full text-[#827870] hover:text-[#181513] cursor-pointer"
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
                    className="w-full px-3 py-2.5 rounded-xl border border-[#D5C9BE] bg-white text-xs focus:outline-none focus:border-[#8E3542]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[#827870] uppercase text-[10px] font-bold">Attributed To</label>
                    <select
                      value={newQuoteSpeaker}
                      onChange={(e) => setNewQuoteSpeaker(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-[#D5C9BE] bg-white text-xs font-bold focus:outline-none"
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
                      className="w-full px-3 py-2 rounded-xl border border-[#D5C9BE] bg-white text-xs font-bold focus:outline-none"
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
                    className="w-full px-3 py-2.5 rounded-xl border border-[#D5C9BE] bg-white text-xs focus:outline-none focus:border-[#8E3542]"
                  />
                </div>

                <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#DDD4C8]">
                  <button
                    type="button"
                    onClick={() => setIsSubmitQuoteOpen(false)}
                    className="px-4 py-2 rounded-xl border border-[#D5C9BE] hover:bg-white text-xs font-mono font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#181513] hover:bg-[#8E3542] text-white text-xs font-mono font-bold transition-colors cursor-pointer shadow-md"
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
