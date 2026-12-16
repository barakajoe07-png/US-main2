"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GazetteSection = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const lucide_react_1 = require("lucide-react");
const canvas_confetti_1 = __importDefault(require("canvas-confetti"));
const gazetteAndQuotes_1 = require("../../utils/gazetteAndQuotes");
const UserIdentityContext_1 = require("../../context/UserIdentityContext");
const PrintPrimitives_1 = require("./PrintPrimitives");
const SPEAKER_COLORS = {
    'Mrs. Slappy': { bg: 'bg-[#8E3542]/10', text: 'text-[#8E3542]', border: 'border-l-4 border-l-[#8E3542]' },
    'Mr. Slappy': { bg: 'bg-[#2E6648]/10', text: 'text-[#2E6648]', border: 'border-l-4 border-l-[#2E6648]' },
    'Both': { bg: 'bg-[#C85A32]/10', text: 'text-[#C85A32]', border: 'border-l-4 border-l-[#C85A32]' },
    'Overheard at 2 AM': { bg: 'bg-[#2B50AA]/10', text: 'text-[#2B50AA]', border: 'border-l-4 border-l-[#2B50AA]' },
};
const GazetteSection = ({ onOpenEditorAI, serverArticles, serverQuotes, }) => {
    const { identity, partner, profile } = (0, UserIdentityContext_1.useUserIdentity)();
    const [articles, setArticles] = (0, react_1.useState)(() => {
        if (serverArticles && serverArticles.length > 0)
            return serverArticles;
        try {
            const stored = localStorage.getItem(gazetteAndQuotes_1.GAZETTE_STORAGE_KEY);
            if (stored)
                return JSON.parse(stored);
        }
        catch { }
        return gazetteAndQuotes_1.INITIAL_GAZETTE_ARTICLES;
    });
    const [quotes, setQuotes] = (0, react_1.useState)(() => {
        if (serverQuotes && serverQuotes.length > 0)
            return serverQuotes;
        try {
            const stored = localStorage.getItem(gazetteAndQuotes_1.QUOTES_STORAGE_KEY);
            if (stored)
                return JSON.parse(stored);
        }
        catch { }
        return gazetteAndQuotes_1.INITIAL_COUPLE_QUOTES;
    });
    (0, react_1.useEffect)(() => {
        if (serverArticles && serverArticles.length > 0) {
            setArticles(serverArticles);
        }
    }, [serverArticles]);
    (0, react_1.useEffect)(() => {
        if (serverQuotes && serverQuotes.length > 0) {
            setQuotes(serverQuotes);
        }
    }, [serverQuotes]);
    const [activeTab, setActiveTab] = (0, react_1.useState)('gazette');
    const [quoteSpeakerFilter, setQuoteSpeakerFilter] = (0, react_1.useState)('all');
    const [quoteCategoryFilter, setQuoteCategoryFilter] = (0, react_1.useState)('all');
    const [quoteSearch, setQuoteSearch] = (0, react_1.useState)('');
    const [isSubmitQuoteOpen, setIsSubmitQuoteOpen] = (0, react_1.useState)(false);
    const [newQuoteText, setNewQuoteText] = (0, react_1.useState)('');
    const [newQuoteSpeaker, setNewQuoteSpeaker] = (0, react_1.useState)(identity);
    const [newQuoteContext, setNewQuoteContext] = (0, react_1.useState)('');
    const [newQuoteCategory, setNewQuoteCategory] = (0, react_1.useState)('chaos');
    const [copiedId, setCopiedId] = (0, react_1.useState)(null);
    const [isGeneratingEdition, setIsGeneratingEdition] = (0, react_1.useState)(false);
    const persistQuotes = (updated) => {
        setQuotes(updated);
        try {
            localStorage.setItem(gazetteAndQuotes_1.QUOTES_STORAGE_KEY, JSON.stringify(updated));
        }
        catch { }
    };
    const persistArticles = (updated) => {
        setArticles(updated);
        try {
            localStorage.setItem(gazetteAndQuotes_1.GAZETTE_STORAGE_KEY, JSON.stringify(updated));
        }
        catch { }
    };
    const handleUpvoteQuote = (quoteId) => {
        const updated = quotes.map((q) => q.id === quoteId ? { ...q, upvotes: q.upvotes + 1 } : q);
        persistQuotes(updated);
        (0, canvas_confetti_1.default)({
            particleCount: 20,
            spread: 35,
            origin: { y: 0.7 },
            colors: ['#D9F944', '#8E3542', '#C85A32'],
        });
    };
    const handleCopyQuote = (q) => {
        navigator.clipboard.writeText(`${q.quote} — ${q.speaker} (${q.context})`);
        setCopiedId(q.id);
        setTimeout(() => setCopiedId(null), 2000);
    };
    const handleAddQuote = (e) => {
        e.preventDefault();
        if (!newQuoteText.trim())
            return;
        const newQ = {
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
                const generatedArticle = data.article || {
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
                (0, canvas_confetti_1.default)({
                    particleCount: 40,
                    spread: 60,
                    colors: ['#D9F944', '#181513', '#8E3542'],
                });
                return;
            }
        }
        catch {
            // Fallback below
        }
        const generatedArticle = {
            id: `gaz_${Date.now()}`,
            volume: `VOL. XII · NO. ${articles.length + 43}`,
            issueDate: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).toUpperCase(),
            headline: 'Exclusive: 5-Minute Warning Declared Scientifically Meaningless by Time Bureau',
            subhead: 'Atomic clocks fail to synchronize with departure timeline as another pair of earrings is auditioned.',
            leadParagraph: 'In a joint inquiry published earlier this morning, the Department of Slappy Logistics concluded that the phrase "I am literally walking out the door" has no correlation with physical proximity to an exit.',
            category: 'INVESTIGATION',
            author: 'By Bureau of Temporal Relativity',
            readTime: '2 min read',
            quoteSnippet: '“Shoes are a concept, not a deadline.” — Anonymous',
        };
        persistArticles([generatedArticle, ...articles]);
        setIsGeneratingEdition(false);
        (0, canvas_confetti_1.default)({
            particleCount: 40,
            spread: 60,
            colors: ['#D9F944', '#181513', '#8E3542'],
        });
    };
    const filteredQuotes = (0, react_1.useMemo)(() => {
        return quotes.filter((q) => {
            if (quoteSpeakerFilter !== 'all' && q.speaker !== quoteSpeakerFilter)
                return false;
            if (quoteCategoryFilter !== 'all' && q.category !== quoteCategoryFilter)
                return false;
            if (quoteSearch.trim()) {
                const query = quoteSearch.toLowerCase();
                return (q.quote.toLowerCase().includes(query) ||
                    q.context.toLowerCase().includes(query) ||
                    q.speaker.toLowerCase().includes(query));
            }
            return true;
        });
    }, [quotes, quoteSpeakerFilter, quoteCategoryFilter, quoteSearch]);
    const leadStory = articles[0] || gazetteAndQuotes_1.INITIAL_GAZETTE_ARTICLES[0];
    const secondaryStories = articles.slice(1);
    return ((0, jsx_runtime_1.jsxs)("div", { className: "relative min-h-screen bg-[#F8F6F0] text-[#181513] py-8 sm:py-12 overflow-hidden", children: [(0, jsx_runtime_1.jsx)("div", { "aria-hidden": "true", className: "pointer-events-none absolute -top-20 -left-20 w-[450px] h-[450px] rounded-full opacity-15 blur-3xl", style: { background: 'radial-gradient(circle, #E8982C 0%, #C85A32 50%, transparent 80%)' } }), (0, jsx_runtime_1.jsx)("div", { "aria-hidden": "true", className: "pointer-events-none absolute top-[40%] -right-24 w-[500px] h-[500px] rounded-full opacity-15 blur-3xl", style: { background: 'radial-gradient(circle, #2E6648 0%, #8FA89B 60%, transparent 80%)' } }), (0, jsx_runtime_1.jsxs)("div", { className: "relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10", children: [(0, jsx_runtime_1.jsxs)("div", { className: "border-b border-[#DDD4C8] pb-6 flex flex-col md:flex-row md:items-end justify-between gap-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "space-y-2", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center gap-2", children: [(0, jsx_runtime_1.jsx)("span", { className: "text-[10px] font-mono tracking-widest uppercase px-2.5 py-0.5 rounded-full bg-[#181513] text-[#F8F6F0] font-bold", children: "VOLUME 03 // THE GAZETTE" }), (0, jsx_runtime_1.jsx)("span", { className: "text-xs font-mono text-[#D94C36] tracking-widest uppercase font-bold px-2.5 py-0.5 rounded-full bg-[#D94C36]/10 border border-[#D94C36]/20", children: "SATIRICAL JOURNALISM & QUOTE ARCHIVE" })] }), (0, jsx_runtime_1.jsx)("h1", { className: "font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#181513]", children: "The Slappy Gazette" }), (0, jsx_runtime_1.jsx)("p", { className: "text-sm text-[#4A423D] max-w-xl leading-relaxed", children: "The only newspaper courageous enough to investigate living room temperature diplomacy, aux cord skirmishes, and 2:00 AM burger sprints." })] }), (0, jsx_runtime_1.jsx)("div", { className: "flex items-center gap-3", children: (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center bg-[#FAF7EE] p-1 border border-[#141413]", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setActiveTab('gazette'), className: `px-4 py-2 text-xs font-mono font-bold flex items-center gap-1.5 pressable cursor-pointer ${activeTab === 'gazette'
                                                ? 'bg-[#141413] text-[#D9F044]'
                                                : 'text-[#4A423D] hover:text-[#141413] hover:bg-[#EFE9DA]'}`, children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Newspaper, { size: 14 }), (0, jsx_runtime_1.jsx)("span", { children: "The Gazette" })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setActiveTab('quotes'), className: `px-4 py-2 text-xs font-mono font-bold flex items-center gap-1.5 pressable cursor-pointer ${activeTab === 'quotes'
                                                ? 'bg-[#141413] text-[#D9F044]'
                                                : 'text-[#4A423D] hover:text-[#141413] hover:bg-[#EFE9DA]'}`, children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Quote, { size: 14 }), (0, jsx_runtime_1.jsxs)("span", { children: ["The Quote Department (", quotes.length, ")"] })] })] }) })] }), activeTab === 'gazette' && ((0, jsx_runtime_1.jsxs)("div", { className: "relative border-2 border-[#181513] bg-[#F7F3E8] shadow-2xl overflow-hidden", children: [(0, jsx_runtime_1.jsx)("div", { "aria-hidden": "true", className: "pointer-events-none absolute inset-0 z-30 newspaper-crease-h opacity-90" }), (0, jsx_runtime_1.jsx)("div", { "aria-hidden": "true", className: "pointer-events-none absolute inset-0 z-30 newspaper-crease-v opacity-85" }), (0, jsx_runtime_1.jsxs)("div", { className: "p-6 sm:p-8 border-b-2 border-[#181513] space-y-4 relative bg-[#FAF7EE]", children: [(0, jsx_runtime_1.jsx)("div", { className: "pointer-events-none absolute right-4 top-4 text-[90px] font-display font-black text-black/5 select-none leading-none", children: "SLAPPY" }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center justify-between border-b-2 border-[#181513] pb-2 text-[10px] font-mono uppercase tracking-widest text-[#4A423D] gap-2", children: [(0, jsx_runtime_1.jsx)("span", { className: "font-bold text-[#2E6648]", children: "WEATHER: 72\u00B0 INSIDE LOFT \u00B7 100% CHANCE OF SNUGGLING" }), (0, jsx_runtime_1.jsx)("span", { className: "px-2 py-0.5 bg-[#C85A32] text-white font-bold", children: "FINAL EDITION" }), (0, jsx_runtime_1.jsx)("span", { children: "PRICE: ONE HUG & CRISPY FRIES" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "text-center py-2 space-y-1", children: [(0, jsx_runtime_1.jsx)("div", { className: "font-serif italic text-xs tracking-widest text-[#8E3542] font-semibold", children: "\u201CAll the News That's Fit to Laugh At\u201D" }), (0, jsx_runtime_1.jsx)("h2", { className: "font-display text-4xl sm:text-6xl md:text-7xl font-black tracking-tight text-[#181513] uppercase ink-bleed", children: "THE SLAPPY GAZETTE" }), (0, jsx_runtime_1.jsxs)("div", { className: "text-[11px] font-mono tracking-widest text-[#4A423D] border-t border-b border-[#181513] py-1.5 mt-2 flex flex-wrap items-center justify-between gap-2", children: [(0, jsx_runtime_1.jsx)("span", { className: "font-bold", children: "EST. 2024 \u00B7 VOL. XII NO. 42" }), (0, jsx_runtime_1.jsx)("span", { className: "text-[#8E3542] font-bold", children: "NAIROBI BUREAU // ARCHIVE EDITION" }), (0, jsx_runtime_1.jsx)("span", { children: "CIRCULATION: TWO (2) HUMANS" })] })] }), (0, jsx_runtime_1.jsx)("div", { className: "flex justify-end pt-2", children: (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: handleGenerateNewEdition, disabled: isGeneratingEdition, className: "px-4 py-2 bg-[#171714] hover:bg-[#393832] text-[#F0EBDD] font-mono text-xs font-bold border border-[#171714] flex items-center gap-2 transition-colors cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Newspaper, { size: 13, className: isGeneratingEdition ? 'animate-spin' : '' }), (0, jsx_runtime_1.jsx)("span", { children: isGeneratingEdition ? 'COMPOSING DISPATCH...' : 'PRINT FRESH DISPATCH' })] }) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#181513]", children: [(0, jsx_runtime_1.jsxs)("div", { className: "lg:col-span-8 p-6 sm:p-8 space-y-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "space-y-3 border-b border-[#181513]/30 pb-5", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2 text-xs font-mono text-[#8E3542] font-bold", children: [(0, jsx_runtime_1.jsx)("span", { className: "px-2 py-0.5 bg-[#8E3542] text-white text-[10px]", children: leadStory.category }), (0, jsx_runtime_1.jsx)("span", { children: leadStory.volume }), (0, jsx_runtime_1.jsx)("span", { children: "\u2022" }), (0, jsx_runtime_1.jsx)("span", { children: leadStory.issueDate })] }), (0, jsx_runtime_1.jsx)("h3", { className: "font-display text-3xl sm:text-5xl font-black tracking-tight text-[#181513] leading-[1.03] ink-bleed", children: leadStory.headline }), (0, jsx_runtime_1.jsx)("p", { className: "font-serif italic text-lg sm:text-xl text-[#4A423D] leading-snug", children: leadStory.subhead })] }), (0, jsx_runtime_1.jsxs)("div", { className: "md:columns-2 gap-6 [column-rule:1px_solid_rgba(24,21,19,0.28)] text-sm sm:text-[15px] text-[#181513] leading-relaxed font-serif text-justify hyphens-auto ink-bleed", children: [(0, jsx_runtime_1.jsx)("p", { className: "first-letter:font-display first-letter:text-5xl first-letter:font-black first-letter:float-left first-letter:mr-2.5 first-letter:leading-[0.82] first-letter:text-[#8E3542]", children: leadStory.leadParagraph }), (0, jsx_runtime_1.jsx)("p", { className: "mt-3", children: "Sources inside the sanctuary confirmed that vinyl playback rates remain calibrated at seventy-two beats per minute while debate appeals remain permanently suspended in favor of birthday flower delivery and late-night hot pot rationing." })] }), leadStory.quoteSnippet && ((0, jsx_runtime_1.jsx)("div", { className: "p-4 bg-[#EAE4F8]/70 border-y border-l-4 border-[#181513] border-l-[#8E3542] text-sm sm:text-base font-serif italic text-[#181513]", children: leadStory.quoteSnippet })), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between text-xs font-mono text-[#827870] pt-2 border-t border-[#181513]/30", children: [(0, jsx_runtime_1.jsx)("span", { className: "font-bold text-[#181513]", children: leadStory.author }), (0, jsx_runtime_1.jsx)("span", { children: leadStory.readTime })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "lg:col-span-4 divide-y divide-[#181513]", children: [secondaryStories.map((story) => ((0, jsx_runtime_1.jsxs)("div", { className: "p-5 sm:p-6 space-y-2.5 bg-[#FAF7EE]/60", children: [(0, jsx_runtime_1.jsxs)("div", { className: "text-[10px] font-mono text-[#8E3542] font-bold uppercase tracking-wider", children: [story.category, " \u00B7 ", story.issueDate] }), (0, jsx_runtime_1.jsx)("h4", { className: "font-display text-xl font-bold text-[#181513] leading-snug ink-bleed", children: story.headline }), (0, jsx_runtime_1.jsx)("p", { className: "text-xs text-[#4A423D] leading-relaxed font-serif text-justify hyphens-auto", children: story.subhead }), (0, jsx_runtime_1.jsxs)("div", { className: "text-[10px] font-mono text-[#827870] pt-2 border-t border-[#181513]/20 flex justify-between font-bold", children: [(0, jsx_runtime_1.jsx)("span", { children: story.author }), (0, jsx_runtime_1.jsx)("span", { children: story.readTime })] })] }, story.id))), (0, jsx_runtime_1.jsxs)("div", { className: "relative p-6 bg-[#181513] text-[#FAF7F2] space-y-4 overflow-hidden", children: [(0, jsx_runtime_1.jsx)(PrintPrimitives_1.CoffeeRingSvg, { className: "absolute -bottom-5 -right-5 w-32 h-32 opacity-70" }), (0, jsx_runtime_1.jsx)("div", { className: "text-[10px] font-mono tracking-widest uppercase text-[#D9F944] font-extrabold border-b border-white/20 pb-2 relative z-10", children: "CLASSIFIEDS & NOTICE BOARD" }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-3 text-xs font-mono text-white/90 relative z-10", children: [(0, jsx_runtime_1.jsxs)("p", { className: "border-l-2 border-[#D9F944] pl-2.5", children: [(0, jsx_runtime_1.jsx)("strong", { className: "text-white", children: "LOST:" }), " One gray oversized hoodie. Last seen on velvet couch. Finder gets rewarded with sweet soy milk."] }), (0, jsx_runtime_1.jsxs)("p", { className: "border-l-2 border-[#C85A32] pl-2.5", children: [(0, jsx_runtime_1.jsx)("strong", { className: "text-white", children: "WANTED:" }), " Candidate willing to scratch head while listening to side B of vinyl album."] })] })] })] })] })] })), activeTab === 'quotes' && ((0, jsx_runtime_1.jsxs)("div", { className: "space-y-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "p-4 sm:p-5 bg-[#FAF7EE] border-2 border-[#181513] flex flex-wrap items-center justify-between gap-4", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center gap-2", children: [(0, jsx_runtime_1.jsx)("span", { className: "text-[10px] font-mono text-[#827870] uppercase tracking-wider font-bold", children: "SPEAKER:" }), ['all', 'Mrs. Slappy', 'Mr. Slappy', 'Both', 'Overheard at 2 AM'].map((spk) => ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setQuoteSpeakerFilter(spk), className: `px-3 py-1.5 text-xs font-mono font-bold pressable cursor-pointer border ${quoteSpeakerFilter === spk
                                                    ? 'bg-[#181513] text-[#D9F044] border-[#181513]'
                                                    : 'bg-[#F8F6F0] text-[#4A423D] border-[#181513]/30 hover:border-[#181513]'}`, children: spk }, spk)))] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-3 w-full sm:w-auto", children: [(0, jsx_runtime_1.jsxs)("div", { className: "relative flex-1 sm:flex-none", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Search, { size: 13, className: "absolute left-2.5 top-1/2 -translate-y-1/2 text-[#827870]" }), (0, jsx_runtime_1.jsx)("input", { type: "text", placeholder: "Search quotes...", value: quoteSearch, onChange: (e) => setQuoteSearch(e.target.value), className: "pl-8 pr-3 py-1.5 border border-[#181513] bg-white text-xs text-[#181513] focus:outline-none w-full sm:w-48" })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setIsSubmitQuoteOpen(true), className: "px-4 py-2 bg-[#8E3542] hover:bg-[#6c2832] text-white text-xs font-mono font-bold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 border border-[#181513]", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Plus, { size: 13 }), (0, jsx_runtime_1.jsx)("span", { children: "Submit Quote" })] })] })] }), (0, jsx_runtime_1.jsx)("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6", children: filteredQuotes.map((q) => {
                                    const isCopied = copiedId === q.id;
                                    const spkMeta = SPEAKER_COLORS[q.speaker] || { bg: 'bg-[#181513]/10', text: 'text-[#181513]', border: 'border-l-4 border-l-[#181513]' };
                                    return ((0, jsx_runtime_1.jsxs)("div", { className: `p-5 bg-[#FAF7EE] border border-[#181513] shadow-sm hover:shadow-lg transition-shadow duration-200 flex flex-col justify-between space-y-4 group ${spkMeta.border}`, children: [(0, jsx_runtime_1.jsxs)("div", { className: "space-y-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between text-[10px] font-mono text-[#827870] border-b border-[#181513]/15 pb-2", children: [(0, jsx_runtime_1.jsx)("span", { className: `uppercase font-bold px-2 py-0.5 rounded-full ${spkMeta.bg} ${spkMeta.text}`, children: q.category }), (0, jsx_runtime_1.jsx)("span", { children: q.date })] }), (0, jsx_runtime_1.jsx)("div", { className: "font-display text-xl font-bold text-[#181513] leading-snug", children: q.quote }), (0, jsx_runtime_1.jsx)("div", { className: "text-xs text-[#4A423D] italic border-l-2 border-[#181513]/25 pl-3 py-0.5 font-serif", children: q.context })] }), (0, jsx_runtime_1.jsxs)("div", { className: "pt-3 flex items-center justify-between border-t border-[#181513]/20 text-xs font-mono", children: [(0, jsx_runtime_1.jsxs)("span", { className: `font-bold ${spkMeta.text}`, children: ["\u2014 ", q.speaker] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => handleCopyQuote(q), className: "p-1.5 hover:bg-[#E5DECF] text-[#827870] hover:text-[#181513] transition-colors cursor-pointer", "aria-label": "Copy quote", children: isCopied ? (0, jsx_runtime_1.jsx)(lucide_react_1.Check, { size: 14, className: "text-[#10B981]" }) : (0, jsx_runtime_1.jsx)(lucide_react_1.Share2, { size: 14 }) }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => handleUpvoteQuote(q.id), className: "flex items-center gap-1 px-2.5 py-1 bg-white border border-[#181513] text-[#8E3542] font-bold hover:bg-[#F3EFE6] transition-colors cursor-pointer", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Heart, { size: 12, fill: "#8E3542" }), (0, jsx_runtime_1.jsx)("span", { children: q.upvotes })] })] })] })] }, q.id));
                                }) })] })), isSubmitQuoteOpen && ((0, jsx_runtime_1.jsx)("div", { role: "dialog", "aria-modal": "true", className: "fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4", onClick: () => setIsSubmitQuoteOpen(false), children: (0, jsx_runtime_1.jsxs)("div", { onClick: (e) => e.stopPropagation(), className: "max-w-md w-full bg-[#FAF7F2] border-2 border-[#141413] shadow-2xl p-6 sm:p-8 space-y-6 text-[#181513] dialog-enter", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between border-b border-[#141413]/25 pb-4", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("div", { className: "text-[10px] font-mono uppercase tracking-widest text-[#8E3542] font-bold", children: "THE QUOTE DEPARTMENT" }), (0, jsx_runtime_1.jsx)("h3", { className: "font-display text-2xl font-bold", children: "Submit Iconic Line" })] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setIsSubmitQuoteOpen(false), className: "p-2 border border-[#141413]/20 text-[#827870] hover:text-[#181513] cursor-pointer", children: (0, jsx_runtime_1.jsx)(lucide_react_1.X, { size: 18 }) })] }), (0, jsx_runtime_1.jsxs)("form", { onSubmit: handleAddQuote, className: "space-y-4 text-xs font-mono", children: [(0, jsx_runtime_1.jsxs)("div", { className: "space-y-1", children: [(0, jsx_runtime_1.jsx)("label", { className: "text-[#827870] uppercase text-[10px] font-bold", children: "What was said?" }), (0, jsx_runtime_1.jsx)("textarea", { rows: 3, required: true, placeholder: "e.g. \u201CI wasn\u2019t even mad, I was just right in advance.\u201D", value: newQuoteText, onChange: (e) => setNewQuoteText(e.target.value), className: "w-full px-3 py-2.5 border border-[#141413]/35 bg-white text-xs focus:outline-none focus:border-[#8E3542]" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-2 gap-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "space-y-1", children: [(0, jsx_runtime_1.jsx)("label", { className: "text-[#827870] uppercase text-[10px] font-bold", children: "Attributed To" }), (0, jsx_runtime_1.jsxs)("select", { value: newQuoteSpeaker, onChange: (e) => setNewQuoteSpeaker(e.target.value), className: "w-full px-3 py-2 border border-[#141413]/35 bg-white text-xs font-bold focus:outline-none", children: [(0, jsx_runtime_1.jsx)("option", { value: "Mrs. Slappy", children: "Mrs. Slappy" }), (0, jsx_runtime_1.jsx)("option", { value: "Mr. Slappy", children: "Mr. Slappy" }), (0, jsx_runtime_1.jsx)("option", { value: "Both", children: "Both" }), (0, jsx_runtime_1.jsx)("option", { value: "Overheard at 2 AM", children: "Overheard at 2 AM" })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-1", children: [(0, jsx_runtime_1.jsx)("label", { className: "text-[#827870] uppercase text-[10px] font-bold", children: "Category" }), (0, jsx_runtime_1.jsxs)("select", { value: newQuoteCategory, onChange: (e) => setNewQuoteCategory(e.target.value), className: "w-full px-3 py-2 border border-[#141413]/35 bg-white text-xs font-bold focus:outline-none", children: [(0, jsx_runtime_1.jsx)("option", { value: "chaos", children: "Chaos" }), (0, jsx_runtime_1.jsx)("option", { value: "late_night", children: "Late Night" }), (0, jsx_runtime_1.jsx)("option", { value: "argument", children: "Argument" }), (0, jsx_runtime_1.jsx)("option", { value: "food", children: "Food" }), (0, jsx_runtime_1.jsx)("option", { value: "romance", children: "Romance" })] })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-1", children: [(0, jsx_runtime_1.jsx)("label", { className: "text-[#827870] uppercase text-[10px] font-bold", children: "Context / Situation" }), (0, jsx_runtime_1.jsx)("input", { type: "text", placeholder: "e.g. In the car 15 minutes after missing our turn", value: newQuoteContext, onChange: (e) => setNewQuoteContext(e.target.value), className: "w-full px-3 py-2.5 border border-[#141413]/35 bg-white text-xs focus:outline-none focus:border-[#8E3542]" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "pt-4 flex items-center justify-end gap-3 border-t border-[#141413]/25", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setIsSubmitQuoteOpen(false), className: "px-4 py-2 border border-[#141413]/30 hover:bg-white text-xs font-mono font-bold cursor-pointer pressable", children: "Cancel" }), (0, jsx_runtime_1.jsx)("button", { type: "submit", className: "px-5 py-2.5 bg-[#141413] hover:bg-[#8E3542] text-white text-xs font-mono font-bold cursor-pointer shadow-md pressable", children: "Preserve in Archive" })] })] })] }) }))] })] }));
};
exports.GazetteSection = GazetteSection;
