import {
  UNIT4_THEME_GALLERIES,
} from './unit4Galleries';
import {
  ChapterGalleryConfig,
  ChapterGalleryItem,
  ChapterThemeGallery,
  UNIT5_ALL_GALLERY_ITEMS,
  UNIT5_THEME_GALLERIES,
} from './unit5Galleries';
import { UNIT3_ALL_GALLERY_ITEMS, UNIT3_THEME_GALLERIES } from './unit3Galleries';
import { UNIT6_ALL_GALLERY_ITEMS, UNIT6_THEME_GALLERIES } from './unit6Galleries';

const UNIT4_NORMALIZED_THEMES: ChapterThemeGallery[] = UNIT4_THEME_GALLERIES.map((g) => ({
  id: `u4-gal-bloque-${g.themeOrder}`,
  storyId: g.storyId,
  themeOrder: g.themeOrder,
  themeTitle: g.themeTitle,
  pages: g.pages,
  quadSrc: g.quadSrc,
  items: g.items as ChapterGalleryItem[],
}));

const UNIT4_NORMALIZED_ITEMS: ChapterGalleryItem[] = UNIT4_NORMALIZED_THEMES.flatMap(
  (g) => g.items
);

export const CHAPTER_GALLERIES: Partial<Record<string, ChapterGalleryConfig>> = {
  u3: {
    unitId: 'u3',
    chapterLabel: 'Capítulo 3 · Ecuador precolombino',
    themes: UNIT3_THEME_GALLERIES,
    allItems: UNIT3_ALL_GALLERY_ITEMS,
  },
  u4: {
    unitId: 'u4',
    chapterLabel: 'Capítulo 4 · Conociendo mi país',
    themes: UNIT4_NORMALIZED_THEMES,
    allItems: UNIT4_NORMALIZED_ITEMS,
  },
  u5: {
    unitId: 'u5',
    chapterLabel: 'Capítulo 5 · Una nueva historia',
    themes: UNIT5_THEME_GALLERIES,
    allItems: UNIT5_ALL_GALLERY_ITEMS,
  },
  u6: {
    unitId: 'u6',
    chapterLabel: 'Capítulo 6 · El Ecuador de las conquistas',
    themes: UNIT6_THEME_GALLERIES,
    allItems: UNIT6_ALL_GALLERY_ITEMS,
  },
};

export const GALLERY_BLOCKS_BY_STORY: Record<string, ChapterThemeGallery[]> = {};
for (const config of Object.values(CHAPTER_GALLERIES)) {
  if (!config) continue;
  for (const theme of config.themes) {
    if (!GALLERY_BLOCKS_BY_STORY[theme.storyId]) {
      GALLERY_BLOCKS_BY_STORY[theme.storyId] = [];
    }
    GALLERY_BLOCKS_BY_STORY[theme.storyId].push(theme);
  }
}

export function getStoryGalleryCount(storyId: string): number {
  const blocks = GALLERY_BLOCKS_BY_STORY[storyId];
  if (!blocks) return 0;
  return blocks.reduce((sum, b) => sum + b.items.length, 0);
}
