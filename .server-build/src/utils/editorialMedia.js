"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MOOD_EDITORIAL_BADGE = exports.MEMORY_ARTWORK_PRESETS = exports.OUR_VIDEOS = exports.EDITORIAL_PHOTOS = exports.NANO_BANANA_ART = exports.OUR_PHOTOS = void 0;
exports.resolveEditorialPoemPhoto = resolveEditorialPoemPhoto;
exports.resolveEditorialMemoryPhoto = resolveEditorialMemoryPhoto;
/** Real couple photos from /ourphoto — served from public/ */
exports.OUR_PHOTOS = {
    photo01: '/ourphoto/photo-01.jpeg',
    photo02: '/ourphoto/photo-02.jpeg',
    photo03: '/ourphoto/photo-03.jpeg',
    flowersGive: '/ourphoto/photo-04-flowers-give.jpeg',
    flowersSmile: '/ourphoto/photo-05-flowers-smile.jpeg',
    flowersPortrait: '/ourphoto/photo-06-flowers-portrait.jpeg',
    flowersEmbrace: '/ourphoto/photo-07-flowers-embrace.jpeg',
    flowersLaugh: '/ourphoto/photo-08-flowers-laugh.jpeg',
    mrsPortrait: '/ourphoto/photo-09-mrs-portrait.jpeg',
    mrsGlasses: '/ourphoto/photo-10-mrs-glasses.jpeg',
    coupleNeonRed: '/ourphoto/photo-11-couple-neon-red.jpeg',
    catDuo: '/ourphoto/photo-12-cat-duo.jpeg',
    birthdayClose: '/ourphoto/photo-13-birthday-close.jpeg',
    birthdayGlow: '/ourphoto/photo-14-birthday-glow.jpeg',
    sunsetKiss: '/ourphoto/photo-15-sunset-kiss.jpeg',
    headscarfChic: '/ourphoto/photo-16-headscarf-chic.jpeg',
    heartFilter: '/ourphoto/photo-17-heart-filter.jpeg',
    neonBlueDuo: '/ourphoto/photo-18-neon-blue-duo.jpeg',
    linenSmile: '/ourphoto/photo-19-linen-smile.jpeg',
    moodySepia: '/ourphoto/photo-20-moody-sepia.jpeg',
    redVibe: '/ourphoto/photo-21-red-vibe.jpeg',
    slappyCheek: '/ourphoto/photo-22-slappy-cheek.jpeg',
};
/** Nano Banana editorial print artwork (color-harmonized to cotton paper palette) */
exports.NANO_BANANA_ART = {
    soundBedPeace: '/images/nano_sound_bed_peace.jpg',
    soundMidnightLofi: '/images/nano_sound_midnight_lofi.jpg',
    soundStargaze: '/images/nano_sound_stargaze.jpg',
    soundChaosFunk: '/images/nano_sound_chaos_funk.svg',
    soundCyberRave: '/images/nano_sound_cyber_rave.jpg',
    atlasCoastalVan: '/images/nano_atlas_coastal_van.jpg',
};
/** Backwards-compat alias — all values now point at real couple photos */
exports.EDITORIAL_PHOTOS = {
    coffeeHands: exports.OUR_PHOTOS.sunsetKiss,
    loveLetter: exports.OUR_PHOTOS.flowersPortrait,
    oceanSunset: exports.OUR_PHOTOS.coupleNeonRed,
    sundayEmbrace: exports.OUR_PHOTOS.flowersEmbrace,
    vinylTurntable: exports.OUR_PHOTOS.flowersSmile,
    rooftopDiner: exports.OUR_PHOTOS.photo03,
    joshuaStars: exports.OUR_PHOTOS.sunsetKiss,
};
/** Real couple videos from /ourphoto — served from public/ */
exports.OUR_VIDEOS = {
    video01: '/ourphoto/video-01.mp4',
    video02: '/ourphoto/video-02.mp4',
    video03: '/ourphoto/video-03.mp4',
    video04: '/ourphoto/video-04.mp4',
    video05: '/ourphoto/video-05.mp4',
    birthday01: '/ourphoto/birthday-video-01.mp4',
    birthday02: '/ourphoto/birthday-video-02.mp4',
    birthday03: '/ourphoto/birthday-video-03.mp4',
    birthday04: '/ourphoto/birthday-video-04.mp4',
    birthday05: '/ourphoto/birthday-video-05.mp4',
    birthday06: '/ourphoto/birthday-video-06.mp4',
    birthday07: '/ourphoto/birthday-video-07.mp4',
    birthday08: '/ourphoto/birthday-video-08.mp4',
    birthday09: '/ourphoto/birthday-video-09.mp4',
    birthday10: '/ourphoto/birthday-video-10.mp4',
    birthday11: '/ourphoto/birthday-video-11.mp4',
};
exports.MEMORY_ARTWORK_PRESETS = [
    { id: 'flowers_smile', label: 'Surprise Bouquet', url: exports.OUR_PHOTOS.flowersSmile },
    { id: 'flowers_portrait', label: 'Rose & Wine Bloom', url: exports.OUR_PHOTOS.flowersPortrait },
    { id: 'flowers_give', label: 'Flower Delivery', url: exports.OUR_PHOTOS.flowersGive },
    { id: 'flowers_embrace', label: 'Sanctuary Embrace', url: exports.OUR_PHOTOS.flowersEmbrace },
    { id: 'mrs_portrait', label: 'Editorial Portrait', url: exports.OUR_PHOTOS.mrsPortrait },
    { id: 'couple_bw', label: 'My Weakly, My Slappy', url: exports.OUR_PHOTOS.photo03 },
    { id: 'couple_neon', label: 'Red Neon Duo', url: exports.OUR_PHOTOS.coupleNeonRed },
    { id: 'mrs_glasses', label: 'Linen & Glasses', url: exports.OUR_PHOTOS.mrsGlasses },
    { id: 'flowers_laugh', label: 'Birthday Joy Laugh', url: exports.OUR_PHOTOS.flowersLaugh },
    { id: 'sunset_kiss', label: 'Sunset Kiss', url: exports.OUR_PHOTOS.sunsetKiss },
];
function resolveEditorialPoemPhoto(poemId, mood) {
    switch (poemId) {
        case 'poem_bed_peace':
            return {
                src: exports.OUR_PHOTOS.flowersSmile,
                kicker: 'FOR THE DAYS WE DO NOTHING, TOGETHER',
                signature: 'Always, us.',
            };
        case 'poem_fridge_light':
            return {
                src: exports.OUR_PHOTOS.photo03,
                kicker: 'A LITTLE NOTE TO KEEP',
                signature: 'Always, us.',
            };
        case 'poem_joshua_sky':
            return {
                src: exports.OUR_PHOTOS.sunsetKiss,
                kicker: 'BY THE WATER, AFTER FIVE',
                signature: 'Always, us.',
            };
        case 'poem_velvet_vinyl':
            return {
                src: exports.OUR_PHOTOS.flowersEmbrace,
                kicker: 'AFTER MIDNIGHT SIDE B',
                signature: 'Always, us.',
            };
        default: {
            const moodMap = {
                bed_peace: { src: exports.OUR_PHOTOS.flowersSmile, kicker: 'QUIET MORNING NOTES' },
                late_night: { src: exports.OUR_PHOTOS.photo03, kicker: 'WRITTEN PAST MIDNIGHT' },
                velvet: { src: exports.OUR_PHOTOS.flowersPortrait, kicker: 'SLOW RHYTHM EDITION' },
                cosmic: { src: exports.OUR_PHOTOS.mrsPortrait, kicker: 'UNDER WIDE SKIES' },
                playful: { src: exports.OUR_PHOTOS.coupleNeonRed, kicker: 'OUR PRIVATE STORY' },
            };
            const picked = moodMap[mood] || moodMap.bed_peace;
            return { ...picked, signature: 'Always, us.' };
        }
    }
}
function resolveEditorialMemoryPhoto(memoryId, rawUrl) {
    if (rawUrl && rawUrl.startsWith('/ourphoto/')) {
        return rawUrl;
    }
    const byId = {
        pol_1: exports.OUR_PHOTOS.flowersSmile,
        pol_2: exports.OUR_PHOTOS.photo03,
        pol_3: exports.OUR_PHOTOS.flowersGive,
        pol_4: exports.OUR_PHOTOS.flowersPortrait,
        pol_5: exports.OUR_PHOTOS.flowersEmbrace,
        pol_6: exports.OUR_PHOTOS.mrsPortrait,
        pol_7: exports.OUR_PHOTOS.coupleNeonRed,
        pol_8: exports.OUR_PHOTOS.flowersLaugh,
        pol_9: exports.OUR_PHOTOS.birthdayClose,
        pol_10: exports.OUR_PHOTOS.birthdayGlow,
        pol_11: exports.OUR_PHOTOS.mrsGlasses,
        pol_12: exports.OUR_PHOTOS.catDuo,
        pol_13: exports.OUR_PHOTOS.sunsetKiss,
        pol_14: exports.OUR_PHOTOS.headscarfChic,
        pol_15: exports.OUR_PHOTOS.heartFilter,
        pol_16: exports.OUR_PHOTOS.neonBlueDuo,
        pol_17: exports.OUR_PHOTOS.linenSmile,
        pol_18: exports.OUR_PHOTOS.moodySepia,
        pol_19: exports.OUR_PHOTOS.redVibe,
        pol_20: exports.OUR_PHOTOS.slappyCheek,
        pol_21: exports.OUR_PHOTOS.photo01,
        pol_22: exports.OUR_PHOTOS.photo02,
    };
    if (byId[memoryId])
        return byId[memoryId];
    if (!rawUrl || rawUrl.startsWith('data:image/svg') || rawUrl.includes('slappy_vibes_poster') || rawUrl.includes('nano_banana')) {
        return exports.OUR_PHOTOS.flowersSmile;
    }
    return rawUrl;
}
exports.MOOD_EDITORIAL_BADGE = {
    bed_peace: 'Bed Peace',
    late_night: 'Late Night',
    velvet: 'Velvet Love',
    cosmic: 'Cosmic Drift',
    playful: 'Inside Joke',
};
