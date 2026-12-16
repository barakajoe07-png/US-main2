"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_POLAROID_MEMORIES = exports.MAX_COMMENT_LENGTH = exports.POLAROID_STORAGE_KEY = exports.POLAROID_FILTERS = void 0;
exports.isValidPolaroidFilterId = isValidPolaroidFilterId;
exports.getPolaroidFilterPreset = getPolaroidFilterPreset;
exports.cycleMemoryFilter = cycleMemoryFilter;
exports.normalizeStoredMemories = normalizeStoredMemories;
exports.deleteMemoryById = deleteMemoryById;
exports.addCommentToMemory = addCommentToMemory;
exports.deleteCommentFromMemory = deleteCommentFromMemory;
exports.POLAROID_FILTERS = [
    {
        id: 'original',
        label: 'Original',
        cssFilter: 'contrast(1.04) saturate(1.05)',
        overlayClass: 'bg-gradient-to-tr from-amber-500/10 via-transparent to-rose-500/10',
    },
    {
        id: 'vintage',
        label: 'Vintage',
        cssFilter: 'sepia(0.35) contrast(1.12) brightness(0.96) saturate(0.85)',
        overlayClass: 'bg-gradient-to-br from-amber-400/20 via-transparent to-rose-900/20',
    },
    {
        id: 'bw',
        label: 'Black & White',
        cssFilter: 'grayscale(1) contrast(1.22) brightness(1.02)',
        overlayClass: 'bg-gradient-to-tr from-slate-900/15 via-transparent to-white/10',
    },
    {
        id: 'sepia',
        label: 'Sepia',
        cssFilter: 'sepia(0.88) contrast(1.08) brightness(0.95)',
        overlayClass: 'bg-amber-700/15',
    },
    {
        id: 'neon',
        label: 'Neon Pop',
        cssFilter: 'saturate(1.65) contrast(1.16) hue-rotate(-10deg) brightness(1.04)',
        overlayClass: 'bg-gradient-to-tr from-fuchsia-500/15 via-transparent to-cyan-400/15',
    },
];
exports.POLAROID_STORAGE_KEY = 'slappy_polaroid_memories_v1';
exports.MAX_COMMENT_LENGTH = 140;
exports.DEFAULT_POLAROID_MEMORIES = [
    {
        id: 'pol_1',
        title: 'The Surprise Rose & Candy Bouquet',
        date: 'Nov 19, 2026 · 5:52 PM',
        imageUrl: '/ourphoto/photo-05-flowers-smile.jpeg',
        story: 'Mr. Slappy surprised Mrs. Slappy with a giant bouquet of pink and burgundy blooms wrapped in craft paper with sweets and chocolates. That radiant smile lit up the entire room.',
        author: 'Both',
        category: 'milestone',
        associatedTrack: 'Bed Peace & Sweet Herbs',
        likes: 48,
        rotationDeg: -2.0,
        tapeColor: 'rgba(244, 63, 94, 0.75)',
        filter: 'original',
        comments: [],
    },
    {
        id: 'pol_2',
        title: 'My Weakly ♡ My Slappy Slappy',
        date: 'Nov 14, 2026 · 1:47 PM',
        imageUrl: '/ourphoto/photo-03.jpeg',
        story: 'The iconic crown and hearts selfie. 99% unserious, 100% together. Two people, countless stories, and zero arguments lost by Mrs. Slappy.',
        author: 'Both',
        category: 'late_night',
        associatedTrack: 'Midnight Lo-fi Pulse',
        likes: 54,
        rotationDeg: 2.5,
        tapeColor: 'rgba(217, 240, 68, 0.85)',
        filter: 'original',
        comments: [],
    },
    {
        id: 'pol_3',
        title: 'Caught Delivering Flowers',
        date: 'Nov 19, 2026 · 5:50 PM',
        imageUrl: '/ourphoto/photo-04-flowers-give.jpeg',
        story: 'Mr. Slappy walking in bundled up in his winter coat and Arsenal jersey, presenting the flowers with the biggest proud grin.',
        author: 'Mr. Slappy',
        category: 'adventure',
        associatedTrack: 'Celestial Bloom',
        likes: 36,
        rotationDeg: -1.5,
        tapeColor: 'rgba(56, 189, 248, 0.75)',
        filter: 'original',
        comments: [],
    },
    {
        id: 'pol_4',
        title: 'Rose Bloom & Silk Wrap',
        date: 'Nov 19, 2026 · 5:58 PM',
        imageUrl: '/ourphoto/photo-06-flowers-portrait.jpeg',
        story: 'A quiet moment admiring the fresh flowers. Silk hair wrap, sweet fragrance filling the room, and that golden sanctuary feeling.',
        author: 'Mrs. Slappy',
        category: 'bed_peace',
        associatedTrack: 'Bed Peace & Sweet Herbs',
        likes: 42,
        rotationDeg: 1.8,
        tapeColor: 'rgba(142, 53, 66, 0.85)',
        filter: 'original',
        comments: [],
    },
    {
        id: 'pol_5',
        title: 'Sanctuary Floral Embrace',
        date: 'Nov 19, 2026 · 5:54 PM',
        imageUrl: '/ourphoto/photo-07-flowers-embrace.jpeg',
        story: 'Leaning in close with the bouquet tucked between us. The softest, most genuine moment of the whole week.',
        author: 'Mrs. Slappy',
        category: 'milestone',
        associatedTrack: 'Bed Peace & Sweet Herbs',
        likes: 51,
        rotationDeg: -2.8,
        tapeColor: 'rgba(234, 179, 8, 0.75)',
        filter: 'original',
        comments: [],
    },
    {
        id: 'pol_6',
        title: 'Golden Hour Editorial',
        date: 'Nov 19, 2026 · 6:11 PM',
        imageUrl: '/ourphoto/photo-09-mrs-portrait.jpeg',
        story: 'Film grain, linen shirt, cross necklace, and moody afternoon light. Looking like an indie vinyl album cover.',
        author: 'Mrs. Slappy',
        category: 'bed_peace',
        associatedTrack: 'Midnight City Drive',
        likes: 39,
        rotationDeg: 1.5,
        tapeColor: 'rgba(168, 85, 247, 0.7)',
        filter: 'original',
        comments: [],
    },
    {
        id: 'pol_7',
        title: 'Red Neon Playtime',
        date: 'Nov 19, 2026 · 6:07 PM',
        imageUrl: '/ourphoto/photo-11-couple-neon-red.jpeg',
        story: 'Making silly faces in the crimson glow. Laughter level officially exceeded safe city guidelines.',
        author: 'Both',
        category: 'inside_joke',
        associatedTrack: 'Quantum Chaos Funk',
        likes: 47,
        rotationDeg: -2.2,
        tapeColor: 'rgba(244, 63, 94, 0.8)',
        filter: 'original',
        comments: [],
    },
    {
        id: 'pol_8',
        title: 'Whispers & Ribbon Laughs',
        date: 'Nov 19, 2026 · 5:53 PM',
        imageUrl: '/ourphoto/photo-08-flowers-laugh.jpeg',
        story: 'Whispering something ridiculous right next to the flowers. Real unfiltered joy.',
        author: 'Both',
        category: 'inside_joke',
        associatedTrack: 'Midnight Lo-fi Pulse',
        likes: 33,
        rotationDeg: 2.0,
        tapeColor: 'rgba(217, 240, 68, 0.8)',
        filter: 'original',
        comments: [],
    },
    {
        id: 'pol_9',
        title: 'The Birthday Floral Wrap',
        date: 'Nov 19, 2026 · 5:52 PM',
        imageUrl: '/ourphoto/photo-13-birthday-close.jpeg',
        story: 'A birthday bouquet of deep burgundy carnations, candy sweets, and craft paper tied with purple silk ribbon.',
        author: 'Mrs. Slappy',
        category: 'milestone',
        associatedTrack: 'Bed Peace & Sweet Herbs',
        likes: 45,
        rotationDeg: -1.7,
        tapeColor: 'rgba(142, 53, 66, 0.8)',
        filter: 'original',
        comments: [],
    },
    {
        id: 'pol_10',
        title: 'Birthday Warmth & Giggles',
        date: 'Nov 19, 2026 · 5:53 PM',
        imageUrl: '/ourphoto/photo-14-birthday-glow.jpeg',
        story: 'Sitting together unwrapping the birthday gifts with the flowers beside us. Laughter ringing through the loft.',
        author: 'Both',
        category: 'milestone',
        associatedTrack: 'Celestial Bloom',
        likes: 52,
        rotationDeg: 2.3,
        tapeColor: 'rgba(217, 240, 68, 0.85)',
        filter: 'original',
        comments: [],
    },
    {
        id: 'pol_11',
        title: 'Golden Hour Glasses',
        date: 'Nov 19, 2026 · 6:29 PM',
        imageUrl: '/ourphoto/photo-10-mrs-glasses.jpeg',
        story: 'Soft dusk lighting, tortoiseshell glasses, and effortless beauty in our sanctuary.',
        author: 'Mrs. Slappy',
        category: 'bed_peace',
        associatedTrack: 'Midnight Lo-fi Pulse',
        likes: 38,
        rotationDeg: -2.1,
        tapeColor: 'rgba(56, 189, 248, 0.75)',
        filter: 'original',
        comments: [],
    },
    {
        id: 'pol_12',
        title: 'The Cat & The Glasses Duo',
        date: 'Nov 19, 2026 · 6:11 PM',
        imageUrl: '/ourphoto/photo-12-cat-duo.jpeg',
        story: 'Playful diptych with our virtual furry roommate matching Mrs. Slappy’s glasses frame for frame.',
        author: 'Both',
        category: 'inside_joke',
        associatedTrack: 'Quantum Chaos Funk',
        likes: 60,
        rotationDeg: 1.9,
        tapeColor: 'rgba(234, 179, 8, 0.8)',
        filter: 'original',
        comments: [],
    },
    {
        id: 'pol_13',
        title: 'Warm Sunset Whisper',
        date: 'Nov 19, 2026 · 6:07 PM',
        imageUrl: '/ourphoto/photo-15-sunset-kiss.jpeg',
        story: 'Late afternoon glow slipping through the blinds. Just us in our own quiet sanctuary.',
        author: 'Both',
        category: 'bed_peace',
        associatedTrack: 'Sunset Balcony Stargaze',
        likes: 41,
        rotationDeg: -1.2,
        tapeColor: 'rgba(244, 63, 94, 0.75)',
        filter: 'original',
        comments: [],
    },
    {
        id: 'pol_14',
        title: 'Headscarf & Velvet Light',
        date: 'Nov 19, 2026 · 6:07 PM',
        imageUrl: '/ourphoto/photo-16-headscarf-chic.jpeg',
        story: 'Aesthetic silk headscarf, soft warm lighting, and that signature calm expression.',
        author: 'Mrs. Slappy',
        category: 'bed_peace',
        associatedTrack: 'Bed Peace & Sweet Herbs',
        likes: 37,
        rotationDeg: 2.4,
        tapeColor: 'rgba(168, 85, 247, 0.7)',
        filter: 'original',
        comments: [],
    },
    {
        id: 'pol_15',
        title: 'Hearts Over Dim Light',
        date: 'Nov 19, 2026 · 6:07 PM',
        imageUrl: '/ourphoto/photo-17-heart-filter.jpeg',
        story: 'Subtle white heart doodles over a moody late-night portrait. Forever our mood.',
        author: 'Mrs. Slappy',
        category: 'late_night',
        associatedTrack: 'Midnight City Drive',
        likes: 49,
        rotationDeg: -2.6,
        tapeColor: 'rgba(217, 240, 68, 0.85)',
        filter: 'original',
        comments: [],
    },
    {
        id: 'pol_16',
        title: 'Blue Neon Sanctuary',
        date: 'Nov 19, 2026 · 6:11 PM',
        imageUrl: '/ourphoto/photo-18-neon-blue-duo.jpeg',
        story: 'Midnight synth lighting, blue hue wash, and late-night shenanigans.',
        author: 'Both',
        category: 'inside_joke',
        associatedTrack: 'Cyberpunk Nightclub Rave',
        likes: 35,
        rotationDeg: 1.4,
        tapeColor: 'rgba(56, 189, 248, 0.8)',
        filter: 'original',
        comments: [],
    },
    {
        id: 'pol_17',
        title: 'Sunday Linen Smile',
        date: 'Nov 19, 2026 · 6:11 PM',
        imageUrl: '/ourphoto/photo-19-linen-smile.jpeg',
        story: 'Fresh white linen shirt, warm tea steaming, and Sunday morning stillness.',
        author: 'Mrs. Slappy',
        category: 'bed_peace',
        associatedTrack: 'Bed Peace & Sweet Herbs',
        likes: 44,
        rotationDeg: -1.8,
        tapeColor: 'rgba(142, 53, 66, 0.8)',
        filter: 'original',
        comments: [],
    },
    {
        id: 'pol_18',
        title: 'Vintage Sepia Drift',
        date: 'Nov 19, 2026 · 6:11 PM',
        imageUrl: '/ourphoto/photo-20-moody-sepia.jpeg',
        story: 'Analog grain, warm sepia tones, and timeless memory energy.',
        author: 'Mrs. Slappy',
        category: 'bed_peace',
        associatedTrack: 'Celestial Bloom',
        likes: 39,
        rotationDeg: 2.1,
        tapeColor: 'rgba(234, 179, 8, 0.75)',
        filter: 'original',
        comments: [],
    },
    {
        id: 'pol_19',
        title: 'Crimson Nightfall',
        date: 'Nov 19, 2026 · 6:11 PM',
        imageUrl: '/ourphoto/photo-21-red-vibe.jpeg',
        story: 'Deep ruby red ambient lighting and unforgettable late-night laughter.',
        author: 'Both',
        category: 'late_night',
        associatedTrack: 'Midnight City Drive',
        likes: 46,
        rotationDeg: -2.3,
        tapeColor: 'rgba(244, 63, 94, 0.85)',
        filter: 'original',
        comments: [],
    },
    {
        id: 'pol_20',
        title: 'The Slappy Cheek Squish',
        date: 'Nov 19, 2026 · 6:11 PM',
        imageUrl: '/ourphoto/photo-22-slappy-cheek.jpeg',
        story: 'Squishing cheeks and posing for 100 selfies until one looks slightly less chaotic.',
        author: 'Both',
        category: 'inside_joke',
        associatedTrack: 'Quantum Chaos Funk',
        likes: 58,
        rotationDeg: 1.6,
        tapeColor: 'rgba(217, 240, 68, 0.85)',
        filter: 'original',
        comments: [],
    },
    {
        id: 'pol_21',
        title: 'Sunday Morning Teak & Linen',
        date: 'Nov 2, 2026 · 9:57 AM',
        imageUrl: '/ourphoto/photo-01.jpeg',
        story: 'Sunlight spilling across the teakwood floor. Coffee brewed, zero alarms set.',
        author: 'Both',
        category: 'bed_peace',
        associatedTrack: 'Bed Peace & Sweet Herbs',
        likes: 31,
        rotationDeg: -1.4,
        tapeColor: 'rgba(56, 189, 248, 0.7)',
        filter: 'original',
        comments: [],
    },
    {
        id: 'pol_22',
        title: 'Laughter Over Morning Plates',
        date: 'Nov 10, 2026 · 12:49 PM',
        imageUrl: '/ourphoto/photo-02.jpeg',
        story: 'Brunch banter, spilled syrup, and that knowing look across the kitchen table.',
        author: 'Both',
        category: 'inside_joke',
        associatedTrack: 'Midnight Lo-fi Pulse',
        likes: 34,
        rotationDeg: 2.0,
        tapeColor: 'rgba(234, 179, 8, 0.8)',
        filter: 'original',
        comments: [],
    },
];
function isValidPolaroidFilterId(value) {
    return typeof value === 'string' && exports.POLAROID_FILTERS.some((f) => f.id === value);
}
function getPolaroidFilterPreset(filterId) {
    return exports.POLAROID_FILTERS.find((f) => f.id === filterId) || exports.POLAROID_FILTERS[0];
}
function cycleMemoryFilter(memories, memoryId) {
    let nextFilter = exports.POLAROID_FILTERS[0];
    const updated = memories.map((m) => {
        if (m.id !== memoryId)
            return m;
        const currentIdx = exports.POLAROID_FILTERS.findIndex((f) => f.id === (m.filter || 'original'));
        const nextIdx = currentIdx === -1 ? 1 % exports.POLAROID_FILTERS.length : (currentIdx + 1) % exports.POLAROID_FILTERS.length;
        nextFilter = exports.POLAROID_FILTERS[nextIdx];
        return {
            ...m,
            filter: nextFilter.id,
        };
    });
    return { memories: updated, nextFilter };
}
function normalizeStoredMemories(raw) {
    if (!Array.isArray(raw)) {
        return exports.DEFAULT_POLAROID_MEMORIES.map((m) => ({
            ...m,
            filter: m.filter || 'original',
            comments: [...(m.comments || [])],
        }));
    }
    const existingIds = new Set(raw.map((r) => r?.id));
    const normalizedRaw = raw.map((item) => {
        const m = item;
        const comments = Array.isArray(m.comments)
            ? m.comments.filter((c) => Boolean(c && typeof c.id === 'string' && typeof c.text === 'string' && c.text.trim().length > 0))
            : [];
        return {
            ...m,
            filter: isValidPolaroidFilterId(m.filter) ? m.filter : 'original',
            comments,
        };
    });
    // Automatically append any newly added authentic default memories (e.g. birthday photos & videos)
    const missingDefaults = exports.DEFAULT_POLAROID_MEMORIES.filter((d) => !existingIds.has(d.id)).map((m) => ({
        ...m,
        filter: m.filter || 'original',
        comments: [...(m.comments || [])],
    }));
    return [...normalizedRaw, ...missingDefaults];
}
function deleteMemoryById(memories, memoryId, currentIndex) {
    const removeIdx = memories.findIndex((m) => m.id === memoryId);
    if (removeIdx === -1) {
        return { memories, nextIndex: currentIndex, removed: null };
    }
    const removed = memories[removeIdx];
    const nextMemories = memories.filter((m) => m.id !== memoryId);
    if (nextMemories.length === 0) {
        return { memories: nextMemories, nextIndex: 0, removed };
    }
    let nextIndex = currentIndex;
    if (removeIdx < currentIndex) {
        nextIndex = currentIndex - 1;
    }
    else if (currentIndex >= nextMemories.length) {
        nextIndex = nextMemories.length - 1;
    }
    return {
        memories: nextMemories,
        nextIndex: Math.max(0, nextIndex),
        removed,
    };
}
function addCommentToMemory(memories, memoryId, rawText, nowLabel = 'Just now', commentId = `cmt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`) {
    const trimmed = rawText.trim().slice(0, exports.MAX_COMMENT_LENGTH);
    if (!trimmed) {
        return { memories, added: null };
    }
    let added = null;
    const next = memories.map((m) => {
        if (m.id !== memoryId)
            return m;
        added = {
            id: commentId,
            text: trimmed,
            createdAt: nowLabel,
        };
        const existing = Array.isArray(m.comments) ? m.comments : [];
        return {
            ...m,
            comments: [...existing, added],
        };
    });
    return { memories: next, added };
}
function deleteCommentFromMemory(memories, memoryId, commentId) {
    return memories.map((m) => {
        if (m.id !== memoryId)
            return m;
        const existing = Array.isArray(m.comments) ? m.comments : [];
        return {
            ...m,
            comments: existing.filter((c) => c.id !== commentId),
        };
    });
}
