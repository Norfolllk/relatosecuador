import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Expand,
  Film,
  Images,
  Pause,
  Play,
  Sparkles,
  X,
} from 'lucide-react';
import { ALL_STORIES } from '../data/curriculum';
import { GLOSSARY } from '../data/glossary';
import { GLOSSARY_IMAGES } from '../data/glossaryImages';
import { KEY_CONCEPT_PHOTOS } from '../data/keyConceptImages';
import {
  ConceptGalleryMatch,
  resolveSceneConceptGalleryMatches,
} from '../data/keyConceptGalleryMatch';
import { UNIT3_REST_SCENE_CONFIGS, Unit3RestSceneId } from '../data/unit3SceneVideoConfigs';
import {
  ChapterGalleryConfig,
  ChapterGalleryItem,
  ChapterThemeGallery,
} from '../data/unit5Galleries';
import { StoryScene, TopicStory, UnitId } from '../types/curriculum';
import { SceneVideoOverride } from '../types/studio';
import { useQuadGallerySlices } from '../utils/quadGallerySlicer';
import { AgriAnimatedSceneId, AgriSceneVideoPlayer } from './AgriSceneVideoPlayer';
import { KeyConceptArtworkSvg } from './KeyConceptVisual';
import { NomadCampVideoPlayer } from './NomadCampVideoPlayer';
import { StorySceneVideoPlayer } from './StorySceneVideoPlayer';
import { TransAnimatedSceneId, TransSceneVideoPlayer } from './TransSceneVideoPlayer';
import { Unit3WorldVideoPlayer } from './Unit3WorldVideoPlayer';

interface GalleryImageFrameProps {
  item: ChapterGalleryItem;
  resolvedSrc?: string;
  hasError?: boolean;
  className?: string;
  imgClassName?: string;
}

const GalleryImageFrame: React.FC<GalleryImageFrameProps> = ({
  item,
  resolvedSrc,
  hasError,
  className = '',
  imgClassName = 'w-full h-full object-cover',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [resolvedSrc]);

  if (!resolvedSrc || hasError || imgFailed) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br from-[#FAF3E3] via-[#F3E9D2] to-[#EADBC0] flex flex-col items-center justify-center p-4 text-center ${className}`}
      >
        <Images className="w-6 h-6 text-amber-800/70 mb-1.5" />
        <span className="text-xs font-semibold text-stone-800 line-clamp-2">{item.title}</span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={`${item.title}: ${item.caption}`}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`${imgClassName} ${className}`}
    />
  );
};

interface LightboxProps {
  items: ChapterGalleryItem[];
  activeIndex: number;
  slicesBySrc: Record<string, [string, string, string, string]>;
  errorBySrc: Record<string, boolean>;
  onChangeIndex: (index: number) => void;
  onClose: () => void;
  onOpenStory?: (storyId: string) => void;
}

export const ChapterGalleryLightbox: React.FC<LightboxProps> = ({
  items,
  activeIndex,
  slicesBySrc,
  errorBySrc,
  onChangeIndex,
  onClose,
  onOpenStory,
}) => {
  const safeIdx = Math.max(0, Math.min(items.length - 1, activeIndex));
  const item = items[safeIdx];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        onChangeIndex((safeIdx - 1 + items.length) % items.length);
      } else if (e.key === 'ArrowRight') {
        onChangeIndex((safeIdx + 1) % items.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [safeIdx, items.length, onClose, onChangeIndex]);

  if (!item) return null;
  const resolvedSrc = slicesBySrc[item.quadSrc]?.[item.quadrant];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      className="fixed inset-0 z-50 bg-stone-950/90 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 sm:px-6 py-3.5 border-b border-stone-200 bg-[#F3F1EC] flex items-center justify-between gap-4">
          <div className="min-w-0 text-xs text-stone-600 flex items-center gap-2 truncate">
            <span className="font-semibold text-amber-800 whitespace-nowrap">
              Tema {item.themeOrder}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate font-medium text-stone-800">{item.themeTitle}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums whitespace-nowrap">{item.pages}</span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="font-mono text-xs text-stone-600 tabular-nums whitespace-nowrap">
              {safeIdx + 1} / {items.length}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar galería"
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-stone-300 bg-white text-stone-700 hover:bg-stone-100 hover:text-stone-900 transition-colors focus-visible:outline-2 focus-visible:outline-amber-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="relative aspect-video bg-[#FAF3E3]">
          <GalleryImageFrame
            item={item}
            resolvedSrc={resolvedSrc}
            hasError={errorBySrc[item.quadSrc]}
            imgClassName="w-full h-full object-contain"
          />

          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => onChangeIndex((safeIdx - 1 + items.length) % items.length)}
                aria-label="Imagen anterior"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 border border-stone-300 text-stone-900 shadow-md flex items-center justify-center hover:bg-amber-50 transition-colors focus-visible:outline-2 focus-visible:outline-amber-700"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => onChangeIndex((safeIdx + 1) % items.length)}
                aria-label="Imagen siguiente"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 border border-stone-300 text-stone-900 shadow-md flex items-center justify-center hover:bg-amber-50 transition-colors focus-visible:outline-2 focus-visible:outline-amber-700"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>

        <div className="p-5 sm:p-6 bg-white flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <h3 className="text-lg sm:text-xl font-bold text-stone-900">{item.title}</h3>
            <p className="text-sm font-medium text-stone-800">{item.caption}</p>
            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">{item.detail}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onOpenStory && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenStory(item.storyId);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-amber-700 text-white hover:bg-amber-800 transition-colors whitespace-nowrap shrink-0"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Leer tema</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onChangeIndex((safeIdx - 1 + items.length) % items.length)}
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-lg border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Anterior</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeIndex((safeIdx + 1) % items.length)}
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-lg border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 whitespace-nowrap shrink-0"
            >
              <span>Siguiente</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface ThemeGalleryStripProps {
  galleries: ChapterThemeGallery[];
  currentSceneId: string;
  /** When true, stretches the card vertically to match the adjacent scene column height on desktop. */
  fillHeight?: boolean;
}

const GALLERY_AUTO_MS = 10000;

export const ChapterThemeGalleryStrip: React.FC<ThemeGalleryStripProps> = ({
  galleries,
  currentSceneId,
  fillHeight = false,
}) => {
  const quadSources = galleries.map((g) => g.quadSrc);
  const { slicesBySrc, errorBySrc } = useQuadGallerySlices(quadSources);

  const matchingBlockIdx = galleries.findIndex((g) =>
    g.items.some((it) => it.relatedSceneIds.includes(currentSceneId))
  );
  const [selectedBlockIdx, setSelectedBlockIdx] = useState(
    matchingBlockIdx >= 0 ? matchingBlockIdx : 0
  );
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    const nextIdx = galleries.findIndex((g) =>
      g.items.some((it) => it.relatedSceneIds.includes(currentSceneId))
    );
    const resolvedBlock = nextIdx >= 0 ? nextIdx : 0;
    setSelectedBlockIdx(resolvedBlock);
    const targetBlock = galleries[resolvedBlock] ?? galleries[0];
    const matchSlide = targetBlock?.items.findIndex((it) =>
      it.relatedSceneIds.includes(currentSceneId)
    );
    setActiveSlideIdx(matchSlide !== undefined && matchSlide >= 0 ? matchSlide : 0);
    setLightboxIdx(null);
  }, [currentSceneId, galleries]);

  const activeBlock = galleries[selectedBlockIdx] ?? galleries[0];
  const activeBlockItems = activeBlock?.items ?? [];
  const safeSlideIdx =
    activeBlockItems.length > 0
      ? Math.max(0, Math.min(activeBlockItems.length - 1, activeSlideIdx))
      : 0;

  // Automatically advance to the next slide every 10 seconds unless paused or lightbox is open
  useEffect(() => {
    if (activeBlockItems.length <= 1 || isPaused || lightboxIdx !== null) return;
    const timer = window.setTimeout(() => {
      setActiveSlideIdx((prev) => (prev + 1) % activeBlockItems.length);
    }, GALLERY_AUTO_MS);
    return () => window.clearTimeout(timer);
  }, [safeSlideIdx, selectedBlockIdx, activeBlockItems.length, isPaused, lightboxIdx]);

  if (!activeBlock || activeBlockItems.length === 0) return null;

  const isSceneExclusive = galleries.length > 1;
  const activeItem = activeBlockItems[safeSlideIdx] ?? activeBlockItems[0];
  const activeResolvedSrc = slicesBySrc[activeItem.quadSrc]?.[activeItem.quadrant];

  const handleSelectBlock = (idx: number) => {
    setSelectedBlockIdx(idx);
    setActiveSlideIdx(0);
  };

  return (
    <div
      className={`bg-white border border-stone-200 rounded-2xl p-4 sm:p-5 ${
        fillHeight ? 'h-full flex flex-col gap-4' : 'space-y-4'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Images className="w-4 h-4 text-amber-800 shrink-0" />
          <h3 className="text-sm font-bold text-stone-900 truncate">
            {isSceneExclusive ? `Galería · ${activeBlock.themeTitle}` : 'Galería del tema'}
          </h3>
          <span className="text-xs text-stone-500 font-mono tabular-nums whitespace-nowrap">
            · {safeSlideIdx + 1}/{activeBlockItems.length} · {activeBlock.pages}
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {galleries.length > 1 && (
            <div className="inline-flex p-0.5 bg-[#F3F1EC] border border-stone-200 rounded-lg overflow-x-auto max-w-full">
              {galleries.map((g, idx) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => handleSelectBlock(idx)}
                  title={g.themeTitle}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedBlockIdx === idx
                      ? 'bg-white text-stone-900 shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {galleries.length > 2 ? `Esc. ${idx + 1}` : `Bloque ${idx + 1} (4)`}
                </button>
              ))}
            </div>
          )}

          {activeBlockItems.length > 1 && (
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              className="min-h-[32px] inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-lg border border-stone-200 bg-[#FAF9F6] text-stone-700 hover:border-amber-600 hover:text-amber-800 transition-colors whitespace-nowrap cursor-pointer"
              aria-label={isPaused ? 'Reanudar cambio automático' : 'Pausar cambio automático'}
            >
              {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              <span>{isPaused ? 'Reanudar' : 'Pausar'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Expanded Featured Slide with Description Below */}
      <div
        className={`rounded-2xl border border-stone-200 overflow-hidden bg-[#FAF9F6] ${
          fillHeight ? 'flex-1 min-h-0 flex flex-col' : ''
        }`}
      >
        <div
          className={`relative bg-[#FAF3E3] overflow-hidden group ${
            fillHeight ? 'flex-1 min-h-[220px] aspect-video lg:aspect-auto' : 'aspect-video'
          }`}
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(safeSlideIdx)}
            aria-label={`Ampliar lámina ${safeSlideIdx + 1}: ${activeItem.title}`}
            className="w-full h-full block cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-700 focus-visible:outline-inset"
          >
            <GalleryImageFrame
              key={activeItem.id}
              item={activeItem}
              resolvedSrc={activeResolvedSrc}
              hasError={errorBySrc[activeItem.quadSrc]}
              imgClassName="w-full h-full object-cover storybook-reveal"
            />
          </button>

          {activeBlockItems.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setActiveSlideIdx(
                    (safeSlideIdx - 1 + activeBlockItems.length) % activeBlockItems.length
                  )
                }
                aria-label="Lámina anterior"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 border border-stone-300 text-stone-900 shadow-md flex items-center justify-center hover:bg-amber-50 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveSlideIdx((safeSlideIdx + 1) % activeBlockItems.length)}
                aria-label="Lámina siguiente"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 border border-stone-300 text-stone-900 shadow-md flex items-center justify-center hover:bg-amber-50 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setLightboxIdx(safeSlideIdx)}
            aria-label="Ver en pantalla completa"
            className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/95 border border-stone-300 text-stone-800 text-[11px] font-semibold shadow-xs hover:bg-amber-50 transition-colors cursor-pointer"
          >
            <Expand className="w-3.5 h-3.5" />
            <span>Ampliar</span>
          </button>

          {/* 10-second auto-advance progress bar */}
          {activeBlockItems.length > 1 && !isPaused && lightboxIdx === null && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-stone-900/20">
              <div
                key={`${selectedBlockIdx}-${safeSlideIdx}-${isPaused ? 'p' : 'r'}`}
                className="h-full w-full bg-amber-500 gallery-progress-bar"
              />
            </div>
          )}
        </div>

        {/* Description below the enlarged image */}
        <div
          key={`desc-${activeItem.id}`}
          className="p-4 sm:p-5 bg-white border-t border-stone-200 space-y-1.5 storybook-reveal"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-500 font-mono tabular-nums">
            <span>
              Lámina {safeSlideIdx + 1} de {activeBlockItems.length}
              {!isPaused && activeBlockItems.length > 1 ? ' · Cambio automático cada 10 s' : ' · En pausa'}
            </span>
            {activeItem.relatedSceneIds.includes(currentSceneId) && (
              <span className="font-sans font-semibold text-amber-800">
                Escena actual
              </span>
            )}
          </div>
          <h4 className="text-base sm:text-lg font-bold text-stone-900 leading-snug">
            {activeItem.title}
          </h4>
          <p className="text-sm font-medium text-stone-800 leading-relaxed">
            {activeItem.caption}
          </p>
          {activeItem.detail && (
            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
              {activeItem.detail}
            </p>
          )}
        </div>
      </div>

      {/* Compact 4-thumbnail quick selector */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {activeBlockItems.map((item, idx) => {
          const isCurrent = idx === safeSlideIdx;
          const resolvedSrc = slicesBySrc[item.quadSrc]?.[item.quadrant];
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveSlideIdx(idx)}
              className={`group text-left rounded-xl overflow-hidden border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-700 ${
                isCurrent
                  ? 'border-amber-700 ring-2 ring-amber-500/30 bg-amber-50/50'
                  : 'border-stone-200 bg-[#FAF9F6] hover:border-stone-400'
              }`}
            >
              <div className="relative aspect-video bg-[#FAF3E3] overflow-hidden">
                <GalleryImageFrame
                  item={item}
                  resolvedSrc={resolvedSrc}
                  hasError={errorBySrc[item.quadSrc]}
                  imgClassName={`w-full h-full object-cover transition-transform duration-200 ${
                    isCurrent ? 'scale-[1.03]' : 'opacity-80 group-hover:opacity-100 group-hover:scale-[1.02]'
                  }`}
                />
              </div>
              <div className="px-2 py-1.5 text-[11px] font-semibold text-stone-800 truncate">
                {idx + 1}. {item.title}
              </div>
            </button>
          );
        })}
      </div>

      {lightboxIdx !== null && (
        <ChapterGalleryLightbox
          items={activeBlockItems}
          activeIndex={lightboxIdx}
          slicesBySrc={slicesBySrc}
          errorBySrc={errorBySrc}
          onChangeIndex={(nextIdx) => {
            setLightboxIdx(nextIdx);
            setActiveSlideIdx(nextIdx);
          }}
          onClose={() => setLightboxIdx(null)}
        />
      )}
    </div>
  );
};

type GallerySectionMode = 'laminas' | 'keywords' | 'concepts' | 'animated';

const GALLERY_UNIT_NUMBERS: Record<UnitId, number> = {
  u3: 3,
  u4: 4,
  u5: 5,
  u6: 6,
};

function galleryEntryUnits(unitRef: string): UnitId[] {
  const matched: UnitId[] = [];
  (['u3', 'u4', 'u5', 'u6'] as UnitId[]).forEach((uid) => {
    const num = GALLERY_UNIT_NUMBERS[uid];
    if (new RegExp(`\\b${num}\\b`).test(unitRef.split('·')[0] ?? '')) {
      matched.push(uid);
    }
  });
  return matched.length > 0 ? matched : ['u3'];
}

interface GalleryConceptItem {
  key: string;
  storyId: string;
  storyTitle: string;
  sceneTitle: string;
  sceneIndex: number;
  conceptIndex: number;
  text: string;
  photoSrc?: string;
  galleryMatch: ConceptGalleryMatch | null;
}

interface GalleryVideoItem {
  key: string;
  storyId: string;
  storyTitle: string;
  storyCoverImage: string;
  scene: StoryScene;
  sceneIndex: number;
  sceneTotal: number;
}

interface ChapterGalleryModalProps {
  config: ChapterGalleryConfig;
  initialStoryId?: string | null;
  stories?: TopicStory[];
  conceptImageOverrides?: Record<string, string>;
  glossaryImageOverrides?: Record<string, string>;
  sceneVideoOverrides?: Record<string, SceneVideoOverride>;
  onClose: () => void;
  onOpenStory: (storyId: string) => void;
}

export const ChapterGalleryModal: React.FC<ChapterGalleryModalProps> = ({
  config,
  initialStoryId = null,
  stories = ALL_STORIES,
  conceptImageOverrides = {},
  glossaryImageOverrides = {},
  sceneVideoOverrides = {},
  onClose,
  onOpenStory,
}) => {
  // Filter can be 'all', a specific theme id, or a storyId (when opened from a story card)
  const [selectedFilter, setSelectedFilter] = useState<string>(initialStoryId ?? 'all');
  const [sectionMode, setSectionMode] = useState<GallerySectionMode>('laminas');
  const [lightboxState, setLightboxState] = useState<{
    items: ChapterGalleryItem[];
    index: number;
  } | null>(null);
  const [expandedVisual, setExpandedVisual] = useState<{
    src?: string;
    svgConcept?: { seedKey: string; conceptText: string };
    title: string;
    subtitle: string;
    description: string;
  } | null>(null);
  const [expandedVideo, setExpandedVideo] = useState<GalleryVideoItem | null>(null);
  const [activeVideoHotspotId, setActiveVideoHotspotId] = useState<string | null>(null);
  const [failedImgs, setFailedImgs] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setSelectedFilter(initialStoryId ?? 'all');
    setSectionMode('laminas');
  }, [initialStoryId, config.unitId]);

  useEffect(() => {
    if (lightboxState !== null || expandedVisual !== null || expandedVideo !== null) {
      const onNestedEsc = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setExpandedVisual(null);
          setExpandedVideo(null);
          setActiveVideoHotspotId(null);
        }
      };
      if (lightboxState === null) {
        window.addEventListener('keydown', onNestedEsc);
        return () => window.removeEventListener('keydown', onNestedEsc);
      }
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxState, expandedVisual, expandedVideo, onClose]);

  const activeStoryFilterId = useMemo(() => {
    if (selectedFilter === 'all') return null;
    const matchTheme = config.themes.find(
      (tg) => tg.id === selectedFilter || tg.storyId === selectedFilter
    );
    return matchTheme?.storyId ?? selectedFilter;
  }, [selectedFilter, config.themes]);

  const unitStories = useMemo(
    () => stories.filter((s) => s.unitId === config.unitId),
    [stories, config.unitId]
  );

  const filteredStories = useMemo(
    () =>
      activeStoryFilterId
        ? unitStories.filter((s) => s.id === activeStoryFilterId)
        : unitStories,
    [unitStories, activeStoryFilterId]
  );

  const unitKeywords = useMemo(
    () => GLOSSARY.filter((entry) => galleryEntryUnits(entry.unitRef).includes(config.unitId)),
    [config.unitId]
  );

  const filteredConcepts = useMemo<GalleryConceptItem[]>(() => {
    const list: GalleryConceptItem[] = [];
    for (const story of filteredStories) {
      story.scenes.forEach((scene, sceneIdx) => {
        const skipIndices = new Set<number>();
        scene.keyConcepts.forEach((_, kcIdx) => {
          const key = `${scene.id}::${kcIdx}`;
          if (conceptImageOverrides[key] || KEY_CONCEPT_PHOTOS[key]) {
            skipIndices.add(kcIdx);
          }
        });
        const matches = resolveSceneConceptGalleryMatches(
          story.id,
          sceneIdx,
          scene.keyConcepts,
          skipIndices
        );
        scene.keyConcepts.forEach((text, kcIdx) => {
          const key = `${scene.id}::${kcIdx}`;
          const photoSrc = conceptImageOverrides[key] || KEY_CONCEPT_PHOTOS[key];
          list.push({
            key,
            storyId: story.id,
            storyTitle: story.title,
            sceneTitle: scene.title,
            sceneIndex: sceneIdx,
            conceptIndex: kcIdx,
            text,
            photoSrc,
            galleryMatch: photoSrc ? null : matches[kcIdx] ?? null,
          });
        });
      });
    }
    return list;
  }, [filteredStories, conceptImageOverrides]);

  const filteredVideos = useMemo<GalleryVideoItem[]>(() => {
    const list: GalleryVideoItem[] = [];
    for (const story of filteredStories) {
      story.scenes.forEach((scene, sceneIdx) => {
        list.push({
          key: scene.id,
          storyId: story.id,
          storyTitle: story.title,
          storyCoverImage: story.coverImage ?? '',
          scene,
          sceneIndex: sceneIdx,
          sceneTotal: story.scenes.length,
        });
      });
    }
    return list;
  }, [filteredStories]);

  const allQuadSources = useMemo(() => {
    const srcs = new Set(config.themes.map((g) => g.quadSrc));
    for (const c of filteredConcepts) {
      if (!c.photoSrc && c.galleryMatch) srcs.add(c.galleryMatch.quadSrc);
    }
    return Array.from(srcs);
  }, [config.themes, filteredConcepts]);

  const { slicesBySrc, errorBySrc } = useQuadGallerySlices(allQuadSources);

  const visibleThemes =
    selectedFilter === 'all'
      ? config.themes
      : config.themes.filter((g) => g.id === selectedFilter || g.storyId === selectedFilter);

  const visibleFlatItems =
    selectedFilter === 'all' ? config.allItems : visibleThemes.flatMap((g) => g.items);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Galería de ${config.chapterLabel}`}
      className="fixed inset-0 z-40 bg-stone-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-6xl max-h-[92vh] bg-[#FAF9F6] border border-stone-200 rounded-2xl overflow-hidden flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 bg-white border-b border-stone-200 flex items-start sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs text-stone-500 flex items-center gap-2">
              <span className="font-semibold text-amber-800">{config.chapterLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {config.themes.length} temas · {config.allItems.length} ilustraciones
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-stone-900 mt-0.5 text-balance">
              Galería ilustrada del capítulo
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar galería del capítulo"
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-700 hover:bg-stone-100 hover:text-stone-900 transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 3 Glossary Section Buttons */}
        <div className="px-5 sm:px-6 py-3 bg-[#FAF7F0] border-b border-stone-200 space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() =>
                setSectionMode((prev) => (prev === 'keywords' ? 'laminas' : 'keywords'))
              }
              className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                sectionMode === 'keywords'
                  ? 'bg-stone-900 border-stone-900 text-white shadow-xs'
                  : 'bg-white border-stone-300 text-stone-800 hover:border-amber-700 hover:bg-amber-50/60'
              }`}
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <BookOpen
                  className={`w-4 h-4 shrink-0 ${
                    sectionMode === 'keywords' ? 'text-amber-300' : 'text-amber-700'
                  }`}
                />
                <span className="text-xs font-bold leading-tight">
                  Glosario ilustrado de palabras clave
                </span>
              </span>
              <span
                className={`font-mono text-[11px] font-bold tabular-nums shrink-0 ${
                  sectionMode === 'keywords' ? 'text-amber-200' : 'text-stone-500'
                }`}
              >
                {unitKeywords.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                setSectionMode((prev) => (prev === 'concepts' ? 'laminas' : 'concepts'))
              }
              className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                sectionMode === 'concepts'
                  ? 'bg-stone-900 border-stone-900 text-white shadow-xs'
                  : 'bg-white border-stone-300 text-stone-800 hover:border-amber-700 hover:bg-amber-50/60'
              }`}
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <Sparkles
                  className={`w-4 h-4 shrink-0 ${
                    sectionMode === 'concepts' ? 'text-amber-300' : 'text-amber-700'
                  }`}
                />
                <span className="text-xs font-bold leading-tight">
                  Glosario ilustrado de Conceptos clave
                </span>
              </span>
              <span
                className={`font-mono text-[11px] font-bold tabular-nums shrink-0 ${
                  sectionMode === 'concepts' ? 'text-amber-200' : 'text-stone-500'
                }`}
              >
                {filteredConcepts.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                setSectionMode((prev) => (prev === 'animated' ? 'laminas' : 'animated'))
              }
              className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                sectionMode === 'animated'
                  ? 'bg-stone-900 border-stone-900 text-white shadow-xs'
                  : 'bg-white border-stone-300 text-stone-800 hover:border-amber-700 hover:bg-amber-50/60'
              }`}
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <Film
                  className={`w-4 h-4 shrink-0 ${
                    sectionMode === 'animated' ? 'text-amber-300' : 'text-amber-700'
                  }`}
                />
                <span className="text-xs font-bold leading-tight">
                  Glosario ilustrado animado
                </span>
              </span>
              <span
                className={`font-mono text-[11px] font-bold tabular-nums shrink-0 ${
                  sectionMode === 'animated' ? 'text-amber-200' : 'text-stone-500'
                }`}
              >
                {filteredVideos.length}
              </span>
            </button>
          </div>
        </div>

        {/* Theme Filter Segmented Control */}
        <div className="px-5 sm:px-6 py-3 bg-[#F3F1EC] border-b border-stone-200 overflow-x-auto flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1.5">
            {sectionMode !== 'laminas' && (
              <button
                type="button"
                onClick={() => setSectionMode('laminas')}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-amber-100 text-amber-900 border border-amber-300 hover:bg-amber-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Images className="w-3.5 h-3.5" />
                <span>Ver láminas ({config.allItems.length})</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setSelectedFilter('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedFilter === 'all'
                  ? 'bg-stone-900 text-white'
                  : 'bg-white text-stone-700 border border-stone-200 hover:border-stone-400'
              }`}
            >
              Todos los temas ({config.allItems.length})
            </button>
            {config.themes.map((tg) => {
              const isActive = selectedFilter === tg.id || selectedFilter === tg.storyId;
              return (
                <button
                  key={tg.id}
                  type="button"
                  onClick={() => setSelectedFilter(tg.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-stone-900 text-white'
                      : 'bg-white text-stone-700 border border-stone-200 hover:border-stone-400'
                  }`}
                >
                  {tg.themeOrder}. {tg.themeTitle} ({tg.items.length})
                </button>
              );
            })}
          </div>
        </div>

        {/* Gallery Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-8">
          {sectionMode === 'laminas' &&
            visibleThemes.map((theme) => (
              <section key={theme.id} className="space-y-3.5">
                <div className="flex flex-wrap items-baseline justify-between gap-3 pb-2.5 border-b border-stone-200">
                  <div>
                    <div className="text-xs text-stone-500 flex items-center gap-2">
                      <span className="font-semibold text-amber-800">
                        Tema {theme.themeOrder}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{theme.pages}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{theme.items.length} láminas</span>
                    </div>
                    <h3 className="text-lg font-bold text-stone-900 mt-0.5">{theme.themeTitle}</h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenStory(theme.storyId);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-stone-300 bg-white text-stone-800 hover:border-amber-700 hover:text-amber-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Leer tema</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {theme.items.map((item, idx) => {
                    const resolvedSrc = slicesBySrc[item.quadSrc]?.[item.quadrant];
                    const flatIndex = visibleFlatItems.findIndex((fi) => fi.id === item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() =>
                          setLightboxState({
                            items: visibleFlatItems,
                            index: flatIndex >= 0 ? flatIndex : idx,
                          })
                        }
                        className="group text-left bg-white border border-stone-200 rounded-2xl overflow-hidden hover:border-amber-700 transition-colors flex flex-col justify-between focus-visible:outline-2 focus-visible:outline-amber-700 cursor-pointer"
                      >
                        <div>
                          <div className="relative aspect-video bg-[#FAF3E3] overflow-hidden border-b border-stone-200/80">
                            <GalleryImageFrame
                              item={item}
                              resolvedSrc={resolvedSrc}
                              hasError={errorBySrc[item.quadSrc]}
                              imgClassName="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                            />
                            <span className="absolute right-2 bottom-2 w-7 h-7 rounded-lg bg-white/95 text-stone-800 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm">
                              <Expand className="w-3.5 h-3.5" />
                            </span>
                          </div>
                          <div className="p-3.5 space-y-1">
                            <div className="text-[11px] font-mono text-stone-500 tabular-nums">
                              Lámina {theme.themeOrder}.{idx + 1}
                            </div>
                            <h4 className="text-sm font-bold text-stone-900 leading-snug">
                              {item.title}
                            </h4>
                            <p className="text-xs text-stone-600 leading-relaxed line-clamp-2">
                              {item.caption}
                            </p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}

          {/* Mode: Glosario ilustrado de palabras clave */}
          {sectionMode === 'keywords' && (
            <section className="space-y-4">
              <div className="pb-2.5 border-b border-stone-200">
                <p className="text-xs font-medium text-amber-800">{config.chapterLabel}</p>
                <h3 className="text-lg font-bold text-stone-900">
                  Glosario ilustrado de palabras clave ({unitKeywords.length})
                </h3>
              </div>
              {unitKeywords.length === 0 ? (
                <div className="bg-white border border-stone-200 rounded-2xl p-8 text-center text-sm text-stone-500">
                  No hay palabras clave registradas para este capítulo.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {unitKeywords.map((entry) => {
                    const imgSrc = glossaryImageOverrides[entry.term] || GLOSSARY_IMAGES[entry.term];
                    const imgKey = `kw:${entry.term}`;
                    const showImg = Boolean(imgSrc) && !failedImgs[imgKey];
                    return (
                      <button
                        key={entry.term}
                        type="button"
                        onClick={() =>
                          setExpandedVisual({
                            src: showImg ? imgSrc : undefined,
                            title: entry.term,
                            subtitle: entry.unitRef,
                            description: entry.definition,
                          })
                        }
                        className="group text-left bg-white border border-stone-200 rounded-2xl overflow-hidden hover:border-amber-700 transition-colors flex flex-col cursor-pointer"
                      >
                        <div className="relative aspect-[4/3] bg-[#FAF3E3] overflow-hidden border-b border-stone-100">
                          {showImg ? (
                            <img
                              src={imgSrc}
                              alt={entry.term}
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setFailedImgs((prev) => ({ ...prev, [imgKey]: true }))
                              }
                              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center p-4 text-center text-amber-900/70">
                              <BookOpen className="w-7 h-7" />
                            </div>
                          )}
                        </div>
                        <div className="p-3.5 space-y-1 flex-1">
                          <div className="text-[10px] font-mono text-amber-800 font-semibold truncate">
                            {entry.unitRef}
                          </div>
                          <h4 className="text-sm font-bold text-stone-900 leading-snug">
                            {entry.term}
                          </h4>
                          <p className="text-xs text-stone-600 leading-relaxed line-clamp-3">
                            {entry.definition}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* Mode: Glosario ilustrado de Conceptos clave */}
          {sectionMode === 'concepts' && (
            <section className="space-y-4">
              <div className="pb-2.5 border-b border-stone-200">
                <p className="text-xs font-medium text-amber-800">
                  {activeStoryFilterId ? 'Tema seleccionado' : config.chapterLabel}
                </p>
                <h3 className="text-lg font-bold text-stone-900">
                  Glosario ilustrado de Conceptos clave ({filteredConcepts.length})
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {filteredConcepts.map((item) => {
                  const sliceSrc = item.galleryMatch
                    ? slicesBySrc[item.galleryMatch.quadSrc]?.[item.galleryMatch.quadrant]
                    : undefined;
                  const resolvedSrc = item.photoSrc || sliceSrc;
                  const imgKey = `kc:${item.key}`;
                  const showPhoto = Boolean(resolvedSrc) && !failedImgs[imgKey];
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() =>
                        setExpandedVisual({
                          src: showPhoto ? resolvedSrc : undefined,
                          svgConcept: showPhoto
                            ? undefined
                            : { seedKey: item.key, conceptText: item.text },
                          title: item.sceneTitle,
                          subtitle: `${item.storyTitle} · Escena ${item.sceneIndex + 1}`,
                          description: item.text,
                        })
                      }
                      className="group text-left bg-white border border-stone-200 rounded-2xl overflow-hidden hover:border-amber-700 transition-colors flex flex-col cursor-pointer"
                    >
                      <div className="relative aspect-[4/3] bg-[#FAF3E3] overflow-hidden border-b border-stone-100">
                        {showPhoto ? (
                          <img
                            src={resolvedSrc}
                            alt={item.text}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedImgs((prev) => ({ ...prev, [imgKey]: true }))
                            }
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                          />
                        ) : (
                          <KeyConceptArtworkSvg
                            seedKey={item.key}
                            conceptText={item.text}
                            className="w-full h-full"
                          />
                        )}
                      </div>
                      <div className="p-3.5 space-y-1 flex-1">
                        <div className="text-[10px] font-mono text-amber-800 font-semibold truncate">
                          Esc. {item.sceneIndex + 1} · {item.sceneTitle}
                        </div>
                        <p className="text-xs font-semibold text-stone-900 leading-snug line-clamp-3">
                          {item.text}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Mode: Glosario ilustrado animado */}
          {sectionMode === 'animated' && (
            <section className="space-y-4">
              <div className="pb-2.5 border-b border-stone-200">
                <p className="text-xs font-medium text-amber-800">
                  Videos narrados y animados por escena
                </p>
                <h3 className="text-lg font-bold text-stone-900">
                  Glosario ilustrado animado ({filteredVideos.length})
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {filteredVideos.map((item) => {
                  const thumb = item.scene.artworkSrc || item.storyCoverImage;
                  const imgKey = `vid:${item.key}`;
                  const showThumb = Boolean(thumb) && !failedImgs[imgKey];
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => {
                        setActiveVideoHotspotId(null);
                        setExpandedVideo(item);
                      }}
                      className="group text-left bg-white border border-stone-200 rounded-2xl overflow-hidden hover:border-amber-700 transition-colors flex flex-col cursor-pointer"
                    >
                      <div className="relative aspect-video bg-[#1C1611] overflow-hidden border-b border-stone-200">
                        {showThumb && (
                          <img
                            src={thumb}
                            alt={item.scene.title}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedImgs((prev) => ({ ...prev, [imgKey]: true }))
                            }
                            className="w-full h-full object-cover opacity-90 group-hover:scale-[1.03] transition-transform duration-200"
                          />
                        )}
                        <div className="absolute inset-0 bg-stone-950/30 flex items-center justify-center">
                          <span className="w-11 h-11 rounded-full bg-white/95 border border-stone-200 text-amber-800 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                            <Play className="w-5 h-5 ml-0.5" />
                          </span>
                        </div>
                      </div>
                      <div className="p-3.5 space-y-1 flex-1">
                        <div className="text-[10px] font-mono text-amber-800 font-semibold truncate">
                          Esc. {item.sceneIndex + 1}/{item.sceneTotal} · {item.storyTitle}
                        </div>
                        <h4 className="text-sm font-bold text-stone-900 leading-snug line-clamp-2">
                          {item.scene.title}
                        </h4>
                        <p className="text-xs text-stone-600 line-clamp-2">
                          {item.scene.artworkCaption}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </div>

      {lightboxState !== null && (
        <ChapterGalleryLightbox
          items={lightboxState.items}
          activeIndex={lightboxState.index}
          slicesBySrc={slicesBySrc}
          errorBySrc={errorBySrc}
          onChangeIndex={(nextIdx) =>
            setLightboxState((prev) => (prev ? { ...prev, index: nextIdx } : null))
          }
          onClose={() => setLightboxState(null)}
          onOpenStory={(storyId) => {
            setLightboxState(null);
            onClose();
            onOpenStory(storyId);
          }}
        />
      )}

      {expandedVisual && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={expandedVisual.title}
          onClick={() => setExpandedVisual(null)}
          className="fixed inset-0 z-50 bg-stone-950/85 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-2xl"
          >
            <div className="relative aspect-[4/3] bg-[#FAF3E3]">
              {expandedVisual.src ? (
                <img
                  src={expandedVisual.src}
                  alt={expandedVisual.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              ) : expandedVisual.svgConcept ? (
                <KeyConceptArtworkSvg
                  seedKey={expandedVisual.svgConcept.seedKey}
                  conceptText={expandedVisual.svgConcept.conceptText}
                  className="w-full h-full"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-amber-800/70">
                  <BookOpen className="w-12 h-12" />
                </div>
              )}
              <button
                type="button"
                onClick={() => setExpandedVisual(null)}
                aria-label="Cerrar vista ampliada"
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 border border-stone-200 text-stone-900 flex items-center justify-center shadow-sm cursor-pointer hover:bg-amber-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-1.5">
              <div className="text-xs font-semibold text-amber-800">{expandedVisual.subtitle}</div>
              <h3 className="text-lg font-bold text-stone-900">{expandedVisual.title}</h3>
              <p className="text-sm text-stone-700 leading-relaxed">{expandedVisual.description}</p>
            </div>
          </div>
        </div>
      )}

      {expandedVideo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Video animado: ${expandedVideo.scene.title}`}
          onClick={() => {
            setExpandedVideo(null);
            setActiveVideoHotspotId(null);
          }}
          className="fixed inset-0 z-50 bg-stone-950/85 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-stone-200 rounded-2xl max-w-4xl w-full overflow-hidden shadow-2xl my-auto"
          >
            <div className="flex items-start justify-between gap-3 px-4 sm:px-5 py-3.5 bg-[#FAF7F0] border-b border-stone-200">
              <div className="min-w-0">
                <div className="text-xs text-amber-800 font-semibold truncate">
                  {expandedVideo.storyTitle} · Escena {expandedVideo.sceneIndex + 1} de{' '}
                  {expandedVideo.sceneTotal}
                </div>
                <h3 className="text-base sm:text-lg font-bold text-stone-900 truncate">
                  {expandedVideo.scene.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setExpandedVideo(null);
                  setActiveVideoHotspotId(null);
                }}
                aria-label="Cerrar video"
                className="w-9 h-9 rounded-full bg-white text-stone-900 border border-stone-200 flex items-center justify-center hover:bg-amber-50 cursor-pointer shrink-0 shadow-xs"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-[#1C1611]">
              {sceneVideoOverrides[expandedVideo.scene.id]?.customVideoUrl?.trim() ? (
                <StorySceneVideoPlayer
                  key={expandedVideo.scene.id}
                  scene={expandedVideo.scene}
                  storyTitle={expandedVideo.storyTitle}
                  imageSrc={expandedVideo.scene.artworkSrc ?? expandedVideo.storyCoverImage}
                  caption={expandedVideo.scene.artworkCaption}
                  hotspots={expandedVideo.scene.hotspots}
                  activeHotspotId={activeVideoHotspotId}
                  onSelectHotspot={setActiveVideoHotspotId}
                  onAudioStart={() => {}}
                  videoOverride={sceneVideoOverrides[expandedVideo.scene.id]}
                />
              ) : expandedVideo.scene.id === 'u3-agri-1' && expandedVideo.scene.artworkSrc ? (
                <NomadCampVideoPlayer
                  key={expandedVideo.scene.id}
                  imageSrc={expandedVideo.scene.artworkSrc}
                  caption={expandedVideo.scene.artworkCaption}
                  onAudioStart={() => {}}
                />
              ) : (expandedVideo.scene.id === 'u3-agri-2' ||
                  expandedVideo.scene.id === 'u3-agri-3' ||
                  expandedVideo.scene.id === 'u3-agri-4' ||
                  expandedVideo.scene.id === 'u3-agri-5') &&
                expandedVideo.scene.artworkSrc ? (
                <AgriSceneVideoPlayer
                  key={expandedVideo.scene.id}
                  sceneId={expandedVideo.scene.id as AgriAnimatedSceneId}
                  fallbackImageSrc={expandedVideo.scene.artworkSrc}
                  caption={expandedVideo.scene.artworkCaption}
                  onAudioStart={() => {}}
                />
              ) : (expandedVideo.scene.id === 'u3-trans-1' ||
                  expandedVideo.scene.id === 'u3-trans-2' ||
                  expandedVideo.scene.id === 'u3-trans-3' ||
                  expandedVideo.scene.id === 'u3-trans-4' ||
                  expandedVideo.scene.id === 'u3-trans-5') &&
                expandedVideo.scene.artworkSrc ? (
                <TransSceneVideoPlayer
                  key={expandedVideo.scene.id}
                  sceneId={expandedVideo.scene.id as TransAnimatedSceneId}
                  fallbackImageSrc={expandedVideo.scene.artworkSrc}
                  caption={expandedVideo.scene.artworkCaption}
                  onAudioStart={() => {}}
                />
              ) : expandedVideo.scene.id in UNIT3_REST_SCENE_CONFIGS &&
                expandedVideo.scene.artworkSrc ? (
                <Unit3WorldVideoPlayer
                  key={expandedVideo.scene.id}
                  sceneId={expandedVideo.scene.id as Unit3RestSceneId}
                  fallbackImageSrc={expandedVideo.scene.artworkSrc}
                  caption={expandedVideo.scene.artworkCaption}
                  onAudioStart={() => {}}
                />
              ) : (
                <StorySceneVideoPlayer
                  key={expandedVideo.scene.id}
                  scene={expandedVideo.scene}
                  storyTitle={expandedVideo.storyTitle}
                  imageSrc={expandedVideo.scene.artworkSrc ?? expandedVideo.storyCoverImage}
                  caption={expandedVideo.scene.artworkCaption}
                  hotspots={expandedVideo.scene.hotspots}
                  activeHotspotId={activeVideoHotspotId}
                  onSelectHotspot={setActiveVideoHotspotId}
                  onAudioStart={() => {}}
                  videoOverride={sceneVideoOverrides[expandedVideo.scene.id]}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
