import coffeeHandsImg from '../assets/images/editorial_coffee_hands_1795062124631.jpg';
import loveLetterImg from '../assets/images/editorial_love_letter_1795062125296.jpg';
import oceanSunsetImg from '../assets/images/editorial_ocean_sunset_1795062125067.jpg';
import sundayEmbraceImg from '../assets/images/editorial_sunday_embrace_1795062125103.jpg';
import vinylTurntableImg from '../assets/images/editorial_vinyl_turntable_1795062124708.jpg';
import { PoemMood } from './poems';

export const EDITORIAL_PHOTOS = {
  coffeeHands: coffeeHandsImg,
  loveLetter: loveLetterImg,
  oceanSunset: oceanSunsetImg,
  sundayEmbrace: sundayEmbraceImg,
  vinylTurntable: vinylTurntableImg,
  rooftopDiner: '/images/rooftop_burgers.jpg',
  joshuaStars: '/images/joshua_tree_stars.jpg',
};

export const MEMORY_ARTWORK_PRESETS = [
  { id: 'sunday', label: 'Sunday Embrace', url: sundayEmbraceImg },
  { id: 'coffee', label: 'Morning Coffee', url: coffeeHandsImg },
  { id: 'sunset', label: 'Coastline Dusk', url: oceanSunsetImg },
  { id: 'letter', label: 'Love Letter', url: loveLetterImg },
  { id: 'vinyl', label: 'Vinyl Corner', url: vinylTurntableImg },
  { id: 'joshua', label: 'Desert Stars', url: '/images/joshua_tree_stars.jpg' },
];

export function resolveEditorialPoemPhoto(poemId: string, mood: PoemMood): {
  src: string;
  kicker: string;
  signature: string;
} {
  switch (poemId) {
    case 'poem_bed_peace':
      return {
        src: coffeeHandsImg,
        kicker: 'FOR THE DAYS WE DO NOTHING, TOGETHER',
        signature: 'Always, us.',
      };
    case 'poem_fridge_light':
      return {
        src: loveLetterImg,
        kicker: 'A LITTLE NOTE TO KEEP',
        signature: 'Always, us.',
      };
    case 'poem_joshua_sky':
      return {
        src: oceanSunsetImg,
        kicker: 'BY THE WATER, AFTER FIVE',
        signature: 'Always, us.',
      };
    case 'poem_velvet_vinyl':
      return {
        src: vinylTurntableImg,
        kicker: 'AFTER MIDNIGHT SIDE B',
        signature: 'Always, us.',
      };
    default: {
      const moodMap: Record<PoemMood, { src: string; kicker: string }> = {
        bed_peace: { src: coffeeHandsImg, kicker: 'QUIET MORNING NOTES' },
        late_night: { src: loveLetterImg, kicker: 'WRITTEN PAST MIDNIGHT' },
        velvet: { src: vinylTurntableImg, kicker: 'SLOW RHYTHM EDITION' },
        cosmic: { src: oceanSunsetImg, kicker: 'UNDER WIDE SKIES' },
        playful: { src: sundayEmbraceImg, kicker: 'OUR PRIVATE STORY' },
      };
      const picked = moodMap[mood] || moodMap.bed_peace;
      return { ...picked, signature: 'Always, us.' };
    }
  }
}

export function resolveEditorialMemoryPhoto(memoryId: string, rawUrl: string): string {
  const byId: Record<string, string> = {
    pol_1: coffeeHandsImg,
    pol_2: sundayEmbraceImg,
    pol_3: loveLetterImg,
    pol_4: oceanSunsetImg,
    pol_5: '/images/rooftop_burgers.jpg',
    pol_6: vinylTurntableImg,
  };
  if (byId[memoryId]) return byId[memoryId];
  if (!rawUrl || rawUrl.startsWith('data:image/svg') || rawUrl.includes('slappy_vibes_poster') || rawUrl.includes('nano_banana')) {
    return sundayEmbraceImg;
  }
  return rawUrl;
}

export const MOOD_EDITORIAL_BADGE: Record<PoemMood, string> = {
  bed_peace: 'Bed Peace',
  late_night: 'Late Night',
  velvet: 'Velvet Love',
  cosmic: 'Cosmic Drift',
  playful: 'Inside Joke',
};
