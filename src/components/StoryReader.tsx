import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  Expand,
  Gamepad2,
  HelpCircle,
  Info,
  Layers,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { CHARACTERS } from '../data/characters';
import { GLOSSARY } from '../data/glossary';
import { GLOSSARY_IMAGES, WORLD_CONNECTION_IMAGES } from '../data/glossaryImages';
import { KEY_CONCEPT_PHOTOS } from '../data/keyConceptImages';
import { resolveSceneConceptGalleryMatches } from '../data/keyConceptGalleryMatch';
import { useQuadGallerySlices } from '../utils/quadGallerySlicer';
import {
  FRAGMENTS_PER_RELIC,
  FRAGMENTS_PER_SUBTOPIC,
  getRelicByStoryId,
  getSubtopicFragmentCount,
} from '../data/relicsData';
import { TopicStory, UnitId } from '../types/curriculum';
import { SceneVideoOverride } from '../types/studio';
import { CharacterAvatar } from './CharacterAvatar';
import { InteractiveDiagram } from './InteractiveDiagram';
import { KeyConceptArtworkSvg, KeyConceptVisual } from './KeyConceptVisual';
import { RelicArtwork } from './RelicArtwork';
import { AgriAnimatedSceneId, AgriSceneVideoPlayer } from './AgriSceneVideoPlayer';
import { NomadCampVideoPlayer } from './NomadCampVideoPlayer';
import { SceneArtwork } from './SceneArtwork';
import { TransAnimatedSceneId, TransSceneVideoPlayer } from './TransSceneVideoPlayer';
import { Unit3WorldVideoPlayer } from './Unit3WorldVideoPlayer';
import { StorySceneVideoPlayer } from './StorySceneVideoPlayer';
import { UNIT3_REST_SCENE_CONFIGS, Unit3RestSceneId } from '../data/unit3SceneVideoConfigs';
import { GALLERY_BLOCKS_BY_STORY } from '../data/chapterGalleries';
import { ChapterThemeGalleryStrip } from './ChapterGalleryViews';
import { TopicProgressionPathCard } from './TopicProgressionPathCard';

interface StoryReaderProps {
  story: TopicStory;
  isCompleted: boolean;
  onComplete: (storyId: string) => void;
  onSceneViewed?: (story: TopicStory, sceneId: string, sceneTitle: string) => void;
  onQuizAnswered?: (story: TopicStory, sceneId: string, correct: boolean) => void;
  onClose: () => void;
  onNextStory?: () => void;
  onStartGame?: (sceneIndex: number) => void;
  onOpenAssessment?: (unitId: UnitId) => void;
  sceneIndex?: number;
  onSceneIndexChange?: (idx: number) => void;
  relicFragments?: number[];
  conceptImageOverrides?: Record<string, string>;
  glossaryImageOverrides?: Record<string, string>;
  sceneVideoOverrides?: Record<string, SceneVideoOverride>;
}

export const StoryReader: React.FC<StoryReaderProps> = ({
  story,
  isCompleted,
  onComplete,
  onSceneViewed,
  onQuizAnswered,
  onClose,
  onNextStory,
  onStartGame,
  onOpenAssessment,
  sceneIndex: controlledSceneIndex,
  onSceneIndexChange,
  relicFragments = [],
  conceptImageOverrides = {},
  glossaryImageOverrides = {},
  sceneVideoOverrides = {},
}) => {
  const [internalSceneIdx, setInternalSceneIdx] = useState(0);
  const sceneIdx =
    typeof controlledSceneIndex === 'number'
      ? Math.min(Math.max(0, controlledSceneIndex), Math.max(0, story.scenes.length - 1))
      : internalSceneIdx;
  const setSceneIdx = (next: number | ((prev: number) => number)) => {
    const resolved = typeof next === 'function' ? next(sceneIdx) : next;
    const clamped = Math.min(Math.max(0, resolved), Math.max(0, story.scenes.length - 1));
    if (onSceneIndexChange) {
      onSceneIndexChange(clamped);
    } else {
      setInternalSceneIdx(clamped);
    }
  };
  const [stageMode, setStageMode] = useState<'artwork' | 'diagram'>('artwork');
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [activeGlossaryTab, setActiveGlossaryTab] = useState<string | null>(null);
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);
  const [speakingTarget, setSpeakingTarget] = useState<'intro' | 'closing' | null>(null);
  const isSpeaking = speakingTarget === 'intro';
  const [imgError, setImgError] = useState(false);
  const [failedGlossaryImgs, setFailedGlossaryImgs] = useState<Record<string, boolean>>({});
  const [worldImgError, setWorldImgError] = useState(false);
  const [expandedVisual, setExpandedVisual] = useState<{
    src?: string;
    svgConcept?: { seedKey: string; conceptText: string };
    title: string;
    subtitle: string;
    description: string;
  } | null>(null);

  const scene = story.scenes[sceneIdx] ?? story.scenes[0];
  const character = CHARACTERS[scene.character];
  const storyGalleryBlocks = GALLERY_BLOCKS_BY_STORY[story.id];
  const conceptGalleryMatches = useMemo(() => {
    const skipIndices = new Set<number>();
    scene.keyConcepts.forEach((_, kcIdx) => {
      const key = `${scene.id}::${kcIdx}`;
      if (conceptImageOverrides[key] || KEY_CONCEPT_PHOTOS[key]) {
        skipIndices.add(kcIdx);
      }
    });
    return resolveSceneConceptGalleryMatches(
      story.id,
      sceneIdx,
      scene.keyConcepts,
      skipIndices
    );
  }, [story.id, sceneIdx, scene.id, scene.keyConcepts, conceptImageOverrides]);

  const conceptQuadSources = useMemo(() => {
    const set = new Set<string>();
    conceptGalleryMatches.forEach((m) => {
      if (m) set.add(m.quadSrc);
    });
    return Array.from(set);
  }, [conceptGalleryMatches]);

  const { slicesBySrc: conceptSlicesBySrc } = useQuadGallerySlices(conceptQuadSources);
  const chapterRelic = getRelicByStoryId(story.id);
  const fragmentLabel = chapterRelic?.fragmentLabels[sceneIdx] ?? scene.title;
  const subtopicEarned = getSubtopicFragmentCount(relicFragments, sceneIdx);
  const totalRelicEarned = Math.min(FRAGMENTS_PER_RELIC, relicFragments.length);
  const summaryIdea = scene.keyConcepts[0] ?? scene.narration;
  const formattedIdea = summaryIdea
    ? `${summaryIdea.charAt(0).toLowerCase()}${summaryIdea.slice(1)}`
    : '';
  const closingDialogue = chapterRelic
    ? subtopicEarned >= FRAGMENTS_PER_SUBTOPIC
      ? `¡En «${scene.title}» aprendimos que ${formattedIdea} ¡Excelente trabajo! Ya conseguiste los ${subtopicEarned}/${FRAGMENTS_PER_SUBTOPIC} fragmentos de «${fragmentLabel}» para «${chapterRelic.relicName}».`
      : `En resumen, en «${scene.title}» aprendimos que ${formattedIdea} Supera el reto de esta escena para ganar hasta ${FRAGMENTS_PER_SUBTOPIC} fragmentos de «${fragmentLabel}» y avanzar en «${chapterRelic.relicName}».`
    : `En resumen, en «${scene.title}» aprendimos que ${formattedIdea} ¡Pon a prueba lo que aprendiste en el reto de esta escena!`;

  useEffect(() => {
    if (typeof controlledSceneIndex !== 'number') {
      setInternalSceneIdx(0);
    }
    setStageMode('artwork');
    setActiveHotspotId(null);
    setSelectedQuizOption(null);
    setImgError(false);
  }, [story.id]);

  useEffect(() => {
    setActiveHotspotId(scene.hotspots?.[0]?.id ?? null);
    setActiveGlossaryTab(null);
    setSelectedQuizOption(null);
    setImgError(false);
    setFailedGlossaryImgs({});
    setWorldImgError(false);
    setExpandedVisual(null);
    if (stageMode === 'diagram' && !scene.diagramType) {
      setStageMode('artwork');
    }
    stopSpeech();
    if (onSceneViewed) {
      onSceneViewed(story, scene.id, scene.title);
    }
  }, [sceneIdx, scene.id]);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  useEffect(() => {
    if (!expandedVisual) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExpandedVisual(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [expandedVisual]);

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingTarget(null);
  };

  const toggleSpeechFor = (target: 'intro' | 'closing', text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speakingTarget === target) {
      stopSpeech();
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'es-EC';
    utterance.rate = 0.96;
    utterance.onend = () => setSpeakingTarget(null);
    utterance.onerror = () => setSpeakingTarget(null);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    setSpeakingTarget(target);
  };

  const toggleSpeech = () => {
    const textToRead = `${scene.title}. ${character.name} dice: ${scene.characterLine}. ${scene.narration}`;
    toggleSpeechFor('intro', textToRead);
  };

  const toggleClosingSpeech = () => {
    toggleSpeechFor('closing', `${character.name} resume: ${closingDialogue}`);
  };

  const activeHotspot = (scene.hotspots ?? []).find((h) => h.id === activeHotspotId) ?? null;
  const glossaryMatches = GLOSSARY.filter((g) => scene.glossaryTerms.includes(g.term));

  const isLastScene = sceneIdx === story.scenes.length - 1;

  const handleNext = () => {
    if (!isLastScene) {
      setSceneIdx((prev) => prev + 1);
    } else {
      onComplete(story.id);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-stone-900 pb-12">
      {/* Sticky story sub-header */}
      <div className="border-b border-stone-200 bg-white/95 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={() => {
                stopSpeech();
                onClose();
              }}
              className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-stone-700 hover:text-stone-900 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Volver al atlas</span>
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs text-stone-500 truncate">
              <span className="font-medium text-stone-700">{story.chapterTitle}</span>
              <span aria-hidden="true">·</span>
              <span>{story.sectionTitle}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{story.pages}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleSpeech}
              className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg border border-stone-200 bg-white text-stone-700 hover:border-amber-600 hover:text-amber-800 transition-colors whitespace-nowrap shrink-0"
              aria-label={isSpeaking ? 'Detener narración' : 'Escuchar narración'}
            >
              {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span>{isSpeaking ? 'Detener audio' : 'Escuchar relato'}</span>
            </button>
            <span className="font-mono text-xs text-stone-600 tabular-nums whitespace-nowrap">
              Escena {sceneIdx + 1} / {story.scenes.length}
            </span>
          </div>
        </div>
      </div>

      {/* Story Title Band */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-3xl">
            <div className="text-xs text-stone-500 flex items-center gap-2 mb-1">
              <span>{story.chapterTitle}</span>
              <span aria-hidden="true">·</span>
              <span>{story.sectionTitle}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">Destreza {story.dcd}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 text-balance">
              {story.title}
            </h1>
            <p className="text-sm text-stone-600 mt-1">{story.subtitle}</p>
          </div>
          {isCompleted && (
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              <span>Historia completada</span>
            </div>
          )}
        </div>

        {/* Grouped subtopic 1–5 card with unique full-color topic illustration */}
        <TopicProgressionPathCard
          story={story}
          sceneIdx={sceneIdx}
          onSelectScene={setSceneIdx}
          relic={chapterRelic}
          relicFragments={relicFragments}
        />

        {/* Character Guide Dialogue — positioned between subtopic buttons and the media/description stage */}
        <div
          key={scene.id}
          className="mt-4 bg-white border border-stone-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 shadow-xs storybook-reveal"
        >
          <div className="flex items-center gap-4 min-w-0 flex-1">
            <CharacterAvatar
              characterId={scene.character}
              size="md"
              animated
              speaking={isSpeaking}
            />
            <div className="min-w-0 flex-1 relative bg-[#FAF7F0] border border-stone-200/80 rounded-2xl px-4 py-3">
              <span
                aria-hidden="true"
                className="hidden sm:block absolute -left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rotate-45 bg-[#FAF7F0] border-l border-b border-stone-200/80"
              />
              <div className="text-xs text-stone-500 flex flex-wrap items-center gap-1.5">
                <span className="font-bold text-stone-900 text-sm">{character.name}</span>
                <span aria-hidden="true">·</span>
                <span>{character.role}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  Tema {sceneIdx + 1} de {story.scenes.length}
                </span>
              </div>
              <p className="text-sm sm:text-[15px] text-stone-800 mt-1 leading-relaxed">
                «{scene.characterLine}»
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleSpeech}
            className={`min-h-[40px] inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center ${
              isSpeaking
                ? 'bg-amber-700 text-white border-amber-700 hover:bg-amber-800'
                : 'bg-white text-stone-700 border-stone-200 hover:border-amber-600 hover:text-amber-800'
            }`}
            aria-label={isSpeaking ? 'Detener narración' : 'Escuchar al personaje'}
          >
            {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span>{isSpeaking ? 'Detener' : 'Escuchar'}</span>
          </button>
        </div>
      </div>

      {/* Reorganized Story Stage */}
      {(() => {
        const hasGallery = Boolean(storyGalleryBlocks && storyGalleryBlocks.length > 0);
        const showWorldNote = Boolean(isLastScene && story.worldConnection);
        const showBottomAssessment = Boolean(scene.quiz || showWorldNote);

        return (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-2 space-y-6">
            {/* Row 1: Left column (Scene Info Card + Illustrated Scene) + Right column (Gallery matching exact height) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Left Zone: Scene info card stacked above Visual Illustration / Interactive Diagram */}
              <div className={`${hasGallery ? 'lg:col-span-7' : 'lg:col-span-12'} flex flex-col gap-4`}>
                {/* Dedicated Scene Information Card — exact same width as the illustrated scene */}
                <div className="bg-white border border-stone-200 rounded-2xl p-5 sm:p-6 shrink-0">
                  <div className="text-xs font-medium text-amber-800">
                    Escena {sceneIdx + 1} de {story.scenes.length}
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-stone-900 mt-0.5">
                    {scene.title}
                  </h2>
                  <p className="text-[15px] text-stone-700 leading-relaxed mt-2.5">
                    {scene.narration}
                  </p>
                </div>

                <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
                  {/* Stage Toolbar */}
                  <div className="px-4 py-3 border-b border-stone-200 bg-[#F3F1EC] flex items-center justify-between gap-4 flex-wrap">
                    <span className="text-xs font-semibold text-stone-700">
                      {stageMode === 'diagram' && scene.diagramTitle
                        ? scene.diagramTitle
                        : scene.artworkCaption}
                    </span>

                    {scene.diagramType && (
                      <div className="inline-flex p-1 bg-stone-200/80 rounded-lg">
                        <button
                          type="button"
                          onClick={() => setStageMode('artwork')}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                            stageMode === 'artwork'
                              ? 'bg-white text-stone-900 shadow-sm'
                              : 'text-stone-600 hover:text-stone-900'
                          }`}
                        >
                          <Compass className="w-3.5 h-3.5" />
                          <span>Escena ilustrada</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setStageMode('diagram')}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                            stageMode === 'diagram'
                              ? 'bg-white text-stone-900 shadow-sm'
                              : 'text-stone-600 hover:text-stone-900'
                          }`}
                        >
                          <Layers className="w-3.5 h-3.5" />
                          <span>Esquema interactivo</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Stage Canvas */}
                  {stageMode === 'diagram' && scene.diagramType ? (
                    <div className="min-h-[340px]">
                      <InteractiveDiagram type={scene.diagramType} />
                    </div>
                  ) : sceneVideoOverrides[scene.id]?.customVideoUrl?.trim() ? (
                    <StorySceneVideoPlayer
                      scene={scene}
                      storyTitle={story.title}
                      imageSrc={scene.artworkSrc ?? ''}
                      caption={scene.artworkCaption}
                      hotspots={scene.hotspots}
                      activeHotspotId={activeHotspotId}
                      onSelectHotspot={setActiveHotspotId}
                      onAudioStart={() => setSpeakingTarget(null)}
                      videoOverride={sceneVideoOverrides[scene.id]}
                    />
                  ) : scene.id === 'u3-agri-1' && scene.artworkSrc && !imgError ? (
                    <NomadCampVideoPlayer
                      imageSrc={scene.artworkSrc}
                      caption={scene.artworkCaption}
                      onAudioStart={() => setSpeakingTarget(null)}
                    />
                  ) : (scene.id === 'u3-agri-2' ||
                      scene.id === 'u3-agri-3' ||
                      scene.id === 'u3-agri-4' ||
                      scene.id === 'u3-agri-5') &&
                    scene.artworkSrc &&
                    !imgError ? (
                    <AgriSceneVideoPlayer
                      sceneId={scene.id as AgriAnimatedSceneId}
                      fallbackImageSrc={scene.artworkSrc}
                      caption={scene.artworkCaption}
                      onAudioStart={() => setSpeakingTarget(null)}
                    />
                  ) : (scene.id === 'u3-trans-1' ||
                      scene.id === 'u3-trans-2' ||
                      scene.id === 'u3-trans-3' ||
                      scene.id === 'u3-trans-4' ||
                      scene.id === 'u3-trans-5') &&
                    scene.artworkSrc &&
                    !imgError ? (
                    <TransSceneVideoPlayer
                      sceneId={scene.id as TransAnimatedSceneId}
                      fallbackImageSrc={scene.artworkSrc}
                      caption={scene.artworkCaption}
                      onAudioStart={() => setSpeakingTarget(null)}
                    />
                  ) : scene.id in UNIT3_REST_SCENE_CONFIGS && scene.artworkSrc && !imgError ? (
                    <Unit3WorldVideoPlayer
                      sceneId={scene.id as Unit3RestSceneId}
                      fallbackImageSrc={scene.artworkSrc}
                      caption={scene.artworkCaption}
                      onAudioStart={() => setSpeakingTarget(null)}
                    />
                  ) : scene.artworkSrc && !imgError ? (
                    <StorySceneVideoPlayer
                      scene={scene}
                      storyTitle={story.title}
                      imageSrc={scene.artworkSrc}
                      caption={scene.artworkCaption}
                      hotspots={scene.hotspots}
                      activeHotspotId={activeHotspotId}
                      onSelectHotspot={setActiveHotspotId}
                      onAudioStart={() => setSpeakingTarget(null)}
                      videoOverride={sceneVideoOverrides[scene.id]}
                    />
                  ) : (
                    <div
                      key={scene.id}
                      className="relative aspect-video bg-[#FAF3E3] overflow-hidden storybook-reveal"
                    >
                      {scene.artworkSrc && !imgError ? (
                        <img
                          src={scene.artworkSrc}
                          alt={scene.artworkCaption}
                          referrerPolicy="no-referrer"
                          onError={() => setImgError(true)}
                          className="w-full h-full object-cover storybook-pan"
                        />
                      ) : (
                        <SceneArtwork
                          illustrationKey={scene.illustrationKey}
                          alt={scene.artworkCaption}
                          className="storybook-pan"
                        />
                      )}
                      <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-[#2F2118]/15" />

                      {/* Interactive hotspots overlaid on scene */}
                      {(scene.hotspots ?? []).map((hs) => {
                        const isActive = hs.id === activeHotspotId;
                        return (
                          <button
                            key={hs.id}
                            type="button"
                            onClick={() => setActiveHotspotId(hs.id)}
                            style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
                            className={`-translate-x-1/2 -translate-y-1/2 absolute px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white shadow-md flex items-center gap-1.5 whitespace-nowrap ${
                              isActive
                                ? 'bg-amber-700 text-white scale-105'
                                : 'bg-white/95 text-stone-900 hover:bg-amber-50 border border-stone-300'
                            }`}
                          >
                            <Info className="w-3.5 h-3.5 shrink-0" />
                            <span>{hs.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Active hotspot detail bar */}
                  {stageMode === 'artwork' && activeHotspot && (
                    <div className="px-4 py-3 bg-[#F3F1EC] border-t border-stone-200 flex items-start gap-3">
                      <Info className="w-4 h-4 text-amber-800 mt-0.5 shrink-0" />
                      <div className="text-xs text-stone-700 leading-relaxed">
                        <span className="font-bold text-stone-900">{activeHotspot.concept}: </span>
                        {activeHotspot.detail}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Zone: Mini-Story Gallery stretched to exact same height as Scene Info + Illustration */}
              {hasGallery && storyGalleryBlocks && (
                <div className="lg:col-span-5 flex flex-col">
                  <ChapterThemeGalleryStrip
                    galleries={storyGalleryBlocks}
                    currentSceneId={scene.id}
                    fillHeight
                  />
                </div>
              )}
            </div>

            {/* Row 2: Full-Width Card — 1 row × 2 columns (Key Concepts with unique reference images | Glossary + Buttons) */}
            <div className="bg-white border border-stone-200 rounded-2xl p-5 sm:p-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-0 lg:divide-x divide-stone-200 items-stretch">
                {/* Column 1: Key Concepts with unique, non-reused reference images */}
                <div className="lg:pr-6">
                  <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wide mb-3.5">
                    Conceptos clave de esta escena
                  </h3>
                  <ul className="space-y-3">
                    {scene.keyConcepts.map((kc, kcIdx) => {
                      const kcKey = `${scene.id}::${kcIdx}`;
                      const kcPhoto = conceptImageOverrides[kcKey] || KEY_CONCEPT_PHOTOS[kcKey];
                      const galMatch = kcPhoto ? null : conceptGalleryMatches[kcIdx] ?? null;
                      const galSlice = galMatch
                        ? conceptSlicesBySrc[galMatch.quadSrc]?.[galMatch.quadrant]
                        : undefined;
                      const resolvedKcSrc = kcPhoto ?? galSlice;
                      const isFromGallery = !kcPhoto && Boolean(galSlice);
                      const hasIllustration = Boolean(kcPhoto || galMatch);
                      return (
                        <li
                          key={kc}
                          className={`p-3 rounded-xl bg-[#FAF9F6] border flex flex-col sm:flex-row gap-3.5 items-start ${
                            hasIllustration
                              ? 'border-stone-200/90'
                              : 'border-dashed border-stone-300'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedVisual({
                                src: resolvedKcSrc,
                                svgConcept: resolvedKcSrc
                                  ? undefined
                                  : { seedKey: kcKey, conceptText: kc },
                                title: `Concepto clave ${kcIdx + 1}`,
                                subtitle: `Escena ${sceneIdx + 1}: ${scene.title}`,
                                description: kc,
                              })
                            }
                            aria-label={`Ampliar imagen de referencia del concepto ${kcIdx + 1}`}
                            className="group relative w-full sm:w-36 aspect-[4/3] shrink-0 rounded-lg overflow-hidden border border-stone-200 bg-[#F8F2E4] cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-700"
                          >
                            <KeyConceptVisual
                              sceneId={scene.id}
                              conceptIndex={kcIdx}
                              conceptText={kc}
                              customSrc={conceptImageOverrides[kcKey]}
                              overrideSrc={galSlice}
                              isFromGallery={isFromGallery}
                              isLoadingSlice={Boolean(galMatch && !galSlice)}
                              className="w-full h-full object-contain"
                            />
                            {!isFromGallery && (
                              <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-[#2F2118]/15" />
                            )}
                            <span className="absolute right-1.5 bottom-1.5 w-6 h-6 rounded-md bg-white/95 text-stone-800 flex items-center justify-center shadow-xs group-hover:bg-amber-50">
                              <Expand className="w-3.5 h-3.5" />
                            </span>
                          </button>
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="text-[11px] font-mono font-semibold text-amber-800 tabular-nums">
                              Concepto {kcIdx + 1} de {scene.keyConcepts.length}
                              {!hasIllustration && (
                                <span className="text-stone-500 font-sans font-normal"> · Pendiente</span>
                              )}
                            </div>
                            <p className="text-xs sm:text-sm text-stone-800 leading-relaxed">
                              {kc}
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {/* Column 2: Glossary Terms — list layout matching Conceptos clave */}
                <div className="pt-5 border-t border-stone-200 lg:pt-0 lg:border-t-0 lg:relative lg:min-h-0">
                  <div className="lg:absolute lg:inset-0 lg:pl-6 flex flex-col min-h-0">
                    <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wide mb-3.5 shrink-0">
                      Palabras clave del glosario (toca para leer)
                    </h3>
                    {glossaryMatches.length > 0 ? (
                      glossaryMatches.length > 2 ? (
                        <div className="flex-1 min-h-0 flex flex-col gap-3">
                          {/* Single non-wrapping row of buttons when 3+ glossary terms exist */}
                          <div className="flex flex-nowrap gap-2 overflow-x-auto pb-1 shrink-0">
                            {glossaryMatches.map((item) => {
                              const isActive = activeGlossaryTab === item.term;
                              return (
                                <button
                                  key={item.term}
                                  type="button"
                                  onClick={() =>
                                    setActiveGlossaryTab((prev) =>
                                      prev === item.term ? null : item.term
                                    )
                                  }
                                  aria-expanded={isActive}
                                  className={`min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-700 ${
                                    isActive
                                      ? 'bg-amber-700 text-white border-amber-700'
                                      : 'bg-[#F3F1EC] text-stone-800 border-stone-200 hover:border-amber-600'
                                  }`}
                                >
                                  {item.term}
                                </button>
                              );
                            })}
                          </div>

                          {(() => {
                            const selectedItem = glossaryMatches.find(
                              (g) => g.term === activeGlossaryTab
                            );
                            if (!selectedItem) {
                              return (
                                <div className="flex-1 min-h-[108px] rounded-xl border border-dashed border-stone-200 bg-[#FAF9F6] px-4 py-3 flex items-center text-xs text-stone-500 leading-relaxed">
                                  Toca cualquiera de los botones de arriba para desplegar su imagen y explicación aquí.
                                </div>
                              );
                            }
                            const imgSrc =
                              glossaryImageOverrides[selectedItem.term] ||
                              GLOSSARY_IMAGES[selectedItem.term];
                            const imgFailed = Boolean(failedGlossaryImgs[selectedItem.term]);
                            return (
                              <div
                                key={selectedItem.term}
                                className="flex-1 min-h-0 p-3 rounded-xl bg-[#FAF9F6] border border-amber-600/45 flex flex-col sm:flex-row gap-3.5 items-stretch lg:overflow-y-auto storybook-reveal"
                              >
                                {imgSrc && !imgFailed ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setExpandedVisual({
                                        src: imgSrc,
                                        title: selectedItem.term,
                                        subtitle: selectedItem.unitRef,
                                        description: selectedItem.definition,
                                      })
                                    }
                                    aria-label={`Ampliar imagen de ${selectedItem.term}`}
                                    className="group relative w-full sm:w-44 lg:w-48 aspect-[4/3] sm:aspect-auto sm:min-h-[108px] sm:self-stretch shrink-0 rounded-lg overflow-hidden border border-stone-200 bg-[#F8F2E4] cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-700"
                                  >
                                    <img
                                      src={imgSrc}
                                      alt={`Ilustración de ${selectedItem.term}`}
                                      referrerPolicy="no-referrer"
                                      onError={() =>
                                        setFailedGlossaryImgs((prev) => ({
                                          ...prev,
                                          [selectedItem.term]: true,
                                        }))
                                      }
                                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                                    />
                                    <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-[#2F2118]/15" />
                                    <span className="absolute right-1.5 bottom-1.5 w-6 h-6 rounded-md bg-white/95 text-stone-800 flex items-center justify-center shadow-xs group-hover:bg-amber-50">
                                      <Expand className="w-3.5 h-3.5" />
                                    </span>
                                  </button>
                                ) : null}
                                <div className="min-w-0 flex-1 flex flex-col justify-between gap-2 py-0.5">
                                  <div className="space-y-1">
                                    <div className="text-[11px] font-mono font-semibold text-amber-800">
                                      {selectedItem.term}
                                    </div>
                                    <p className="text-xs sm:text-sm text-stone-800 leading-relaxed">
                                      {selectedItem.definition}
                                    </p>
                                  </div>
                                  <div className="text-[11px] font-mono text-stone-500">
                                    {selectedItem.unitRef}
                                  </div>
                                </div>
                              </div>
                            );
                          })()}
                        </div>
                      ) : glossaryMatches.length === 1 ? (
                        (() => {
                          const item = glossaryMatches[0];
                          const imgSrc =
                            glossaryImageOverrides[item.term] || GLOSSARY_IMAGES[item.term];
                          const imgFailed = Boolean(failedGlossaryImgs[item.term]);
                          return (
                            <div className="flex-1 min-h-0 p-3 rounded-xl bg-[#FAF9F6] border border-stone-200/90 flex flex-col sm:flex-row gap-3.5 items-stretch lg:overflow-y-auto">
                              {imgSrc && !imgFailed ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedVisual({
                                      src: imgSrc,
                                      title: item.term,
                                      subtitle: item.unitRef,
                                      description: item.definition,
                                    })
                                  }
                                  aria-label={`Ampliar imagen de ${item.term}`}
                                  className="group relative w-full sm:w-44 lg:w-48 aspect-[4/3] sm:aspect-auto sm:min-h-[108px] sm:self-stretch shrink-0 rounded-lg overflow-hidden border border-stone-200 bg-[#F8F2E4] cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-700"
                                >
                                  <img
                                    src={imgSrc}
                                    alt={`Ilustración de ${item.term}`}
                                    referrerPolicy="no-referrer"
                                    onError={() =>
                                      setFailedGlossaryImgs((prev) => ({
                                        ...prev,
                                        [item.term]: true,
                                      }))
                                    }
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                                  />
                                  <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-[#2F2118]/15" />
                                  <span className="absolute right-1.5 bottom-1.5 w-6 h-6 rounded-md bg-white/95 text-stone-800 flex items-center justify-center shadow-xs group-hover:bg-amber-50">
                                    <Expand className="w-3.5 h-3.5" />
                                  </span>
                                </button>
                              ) : null}
                              <div className="min-w-0 flex-1 flex flex-col justify-between gap-2 py-0.5">
                                <div className="space-y-1">
                                  <div className="text-[11px] font-mono font-semibold text-amber-800">
                                    {item.term}
                                  </div>
                                  <p className="text-xs sm:text-sm text-stone-800 leading-relaxed">
                                    {item.definition}
                                  </p>
                                </div>
                                <div className="text-[11px] font-mono text-stone-500">
                                  {item.unitRef}
                                </div>
                              </div>
                            </div>
                          );
                        })()
                      ) : (
                        <ul className="space-y-3 flex-1 min-h-0 lg:overflow-y-auto lg:pr-1">
                          {glossaryMatches.map((item, gIdx) => {
                            const imgSrc =
                              glossaryImageOverrides[item.term] || GLOSSARY_IMAGES[item.term];
                            const imgFailed = Boolean(failedGlossaryImgs[item.term]);
                            return (
                              <li
                                key={item.term}
                                className="p-3 rounded-xl bg-[#FAF9F6] border border-stone-200/90 flex flex-col sm:flex-row gap-3.5 items-start"
                              >
                                {imgSrc && !imgFailed ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setExpandedVisual({
                                        src: imgSrc,
                                        title: item.term,
                                        subtitle: item.unitRef,
                                        description: item.definition,
                                      })
                                    }
                                    aria-label={`Ampliar imagen de ${item.term}`}
                                    className="group relative w-full sm:w-36 aspect-[4/3] shrink-0 rounded-lg overflow-hidden border border-stone-200 bg-[#F8F2E4] cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-700"
                                  >
                                    <img
                                      src={imgSrc}
                                      alt={`Ilustración de ${item.term}`}
                                      referrerPolicy="no-referrer"
                                      onError={() =>
                                        setFailedGlossaryImgs((prev) => ({
                                          ...prev,
                                          [item.term]: true,
                                        }))
                                      }
                                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                                    />
                                    <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-[#2F2118]/15" />
                                    <span className="absolute right-1.5 bottom-1.5 w-6 h-6 rounded-md bg-white/95 text-stone-800 flex items-center justify-center shadow-xs group-hover:bg-amber-50">
                                      <Expand className="w-3.5 h-3.5" />
                                    </span>
                                  </button>
                                ) : null}
                                <div className="min-w-0 flex-1 space-y-1">
                                  <div className="text-[11px] font-mono font-semibold text-amber-800 tabular-nums">
                                    {item.term} · {gIdx + 1} de {glossaryMatches.length}
                                  </div>
                                  <p className="text-xs sm:text-sm text-stone-800 leading-relaxed">
                                    {item.definition}
                                  </p>
                                  <div className="text-[10px] font-mono text-stone-500">
                                    {item.unitRef}
                                  </div>
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      )
                    ) : (
                      <p className="text-xs text-stone-500 leading-relaxed">
                        Esta escena no tiene términos adicionales en el glosario.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Row 3: Quick Comprehension Quiz & World Connection Note */}
            {showBottomAssessment && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {scene.quiz && (
                  <div
                    className={`bg-white border border-stone-200 rounded-2xl p-5 sm:p-6 ${
                      showWorldNote ? 'lg:col-span-7' : 'lg:col-span-12'
                    }`}
                  >
                    <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wide mb-2">
                      Comprueba lo aprendido con {character.name}
                    </h3>
                    <p className="text-sm font-semibold text-stone-900 mb-3">
                      {scene.quiz.question}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {scene.quiz.options.map((opt, idx) => {
                        const chosen = selectedQuizOption === idx;
                        const isRight = idx === scene.quiz!.correctIndex;
                        let btnStyle =
                          'bg-white border-stone-200 text-stone-800 hover:border-amber-600';
                        if (selectedQuizOption !== null) {
                          if (chosen && isRight) {
                            btnStyle = 'bg-emerald-50 border-emerald-600 text-emerald-950';
                          } else if (chosen && !isRight) {
                            btnStyle = 'bg-red-50 border-red-500 text-red-900';
                          } else if (isRight) {
                            btnStyle = 'bg-emerald-50/50 border-emerald-300 text-stone-800';
                          }
                        }
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              if (selectedQuizOption === null && onQuizAnswered) {
                                onQuizAnswered(story, scene.id, idx === scene.quiz!.correctIndex);
                              }
                              setSelectedQuizOption(idx);
                            }}
                            className={`w-full text-left px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border transition-colors cursor-pointer ${btnStyle}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {selectedQuizOption !== null && (
                      <p
                        className={`mt-3 text-xs leading-relaxed p-3 rounded-xl border ${
                          selectedQuizOption === scene.quiz.correctIndex
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                            : 'bg-amber-50 border-amber-200 text-amber-950'
                        }`}
                      >
                        {selectedQuizOption === scene.quiz.correctIndex
                          ? scene.quiz.feedbackCorrect
                          : scene.quiz.feedbackIncorrect}
                      </p>
                    )}
                  </div>
                )}

                {showWorldNote && story.worldConnection && (
                  <div
                    className={`bg-white border border-stone-200 rounded-2xl p-5 sm:p-6 ${
                      scene.quiz ? 'lg:col-span-5' : 'lg:col-span-12'
                    }`}
                  >
                    <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wide mb-3">
                      {story.worldConnection.title} · {story.worldConnection.page}
                    </h3>
                    <div className="p-3.5 rounded-xl bg-[#F3F1EC] border border-stone-200 flex flex-col sm:flex-row gap-3.5 items-start">
                      {WORLD_CONNECTION_IMAGES[story.id] && !worldImgError ? (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedVisual({
                              src: WORLD_CONNECTION_IMAGES[story.id],
                              title: story.worldConnection!.title,
                              subtitle: story.worldConnection!.page,
                              description: story.worldConnection!.note,
                            })
                          }
                          aria-label={`Ampliar imagen de ${story.worldConnection.title}`}
                          className="group relative w-full sm:w-32 aspect-video sm:aspect-[4/3] shrink-0 rounded-lg overflow-hidden border border-stone-200 bg-[#FAF3E3] cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-700"
                        >
                          <img
                            src={WORLD_CONNECTION_IMAGES[story.id]}
                            alt={story.worldConnection.title}
                            referrerPolicy="no-referrer"
                            onError={() => setWorldImgError(true)}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                          />
                          <span className="absolute right-1.5 bottom-1.5 w-6 h-6 rounded-md bg-white/95 text-stone-800 flex items-center justify-center shadow-xs group-hover:bg-amber-50">
                            <Expand className="w-3.5 h-3.5" />
                          </span>
                        </button>
                      ) : null}
                      <p className="text-xs sm:text-sm text-stone-700 leading-relaxed min-w-0 flex-1">
                        {story.worldConnection.note}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Closing Character Summary & Relic Fragment Reward Card (same format as top dialogue card) */}
            <div
              key={`closing-${scene.id}`}
              className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 shadow-xs storybook-reveal"
            >
              <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
                <CharacterAvatar
                  characterId={scene.character}
                  size="md"
                  animated
                  speaking={speakingTarget === 'closing'}
                />
                <div className="min-w-0 flex-1 relative bg-[#FAF7F0] border border-stone-200/80 rounded-2xl px-4 py-3.5 space-y-3">
                  <span
                    aria-hidden="true"
                    className="hidden sm:block absolute -left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rotate-45 bg-[#FAF7F0] border-l border-b border-stone-200/80"
                  />
                  <div>
                    <div className="text-xs text-stone-500 flex flex-wrap items-center gap-1.5">
                      <span className="font-bold text-stone-900 text-sm">{character.name}</span>
                      <span aria-hidden="true">·</span>
                      <span>Resumen y recompensa</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        Tema {sceneIdx + 1} de {story.scenes.length}
                      </span>
                    </div>
                    <p className="text-sm sm:text-[15px] text-stone-800 mt-1 leading-relaxed">
                      «{closingDialogue}»
                    </p>
                  </div>

                  {chapterRelic && (
                    <div className="pt-2.5 border-t border-stone-200/80 flex items-center gap-3">
                      <RelicArtwork
                        relic={chapterRelic}
                        fragments={relicFragments}
                        size="sm"
                      />
                      <div className="min-w-0 leading-snug">
                        <div className="text-[11px] font-bold uppercase tracking-wide text-amber-800">
                          Fragmento de la reliquia a ganar
                        </div>
                        <div className="text-xs sm:text-sm font-bold text-stone-900 truncate">
                          {fragmentLabel} · {chapterRelic.relicName}
                        </div>
                        <div className="text-[11px] font-mono text-stone-600 tabular-nums">
                          {subtopicEarned}/{FRAGMENTS_PER_SUBTOPIC} en esta escena · Total {totalRelicEarned}/{FRAGMENTS_PER_RELIC} fragmentos
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Escuchar button with Iniciar reto & Siguiente escena directly underneath */}
              <div className="flex flex-col gap-2 shrink-0 w-full sm:w-[196px]">
                <button
                  type="button"
                  onClick={toggleClosingSpeech}
                  className={`min-h-[40px] w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap cursor-pointer ${
                    speakingTarget === 'closing'
                      ? 'bg-amber-700 text-white border-amber-700 hover:bg-amber-800'
                      : 'bg-white text-stone-700 border-stone-200 hover:border-amber-600 hover:text-amber-800'
                  }`}
                  aria-label={
                    speakingTarget === 'closing'
                      ? 'Detener resumen'
                      : 'Escuchar resumen y recompensa'
                  }
                >
                  {speakingTarget === 'closing' ? (
                    <VolumeX className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                  <span>{speakingTarget === 'closing' ? 'Detener' : 'Escuchar'}</span>
                </button>

                {onStartGame && (
                  <button
                    type="button"
                    onClick={() => {
                      stopSpeech();
                      onStartGame(sceneIdx);
                    }}
                    className="min-h-[44px] w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-stone-900 text-white hover:bg-amber-700 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Gamepad2 className="w-3.5 h-3.5" />
                    <span>Iniciar reto</span>
                  </button>
                )}

                {isLastScene && onOpenAssessment && (
                  <button
                    type="button"
                    onClick={() => {
                      stopSpeech();
                      onOpenAssessment(story.unitId);
                    }}
                    className="min-h-[44px] w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-emerald-700 bg-emerald-50 text-emerald-900 hover:bg-emerald-100 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Cuestionario U{story.unitId.replace('u', '')}</span>
                  </button>
                )}

                {isLastScene && isCompleted ? (
                  onNextStory ? (
                    <button
                      type="button"
                      onClick={onNextStory}
                      className="min-h-[44px] w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-emerald-700 text-white hover:bg-emerald-800 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <span>Siguiente tema</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : null
                ) : (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="min-h-[44px] w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-amber-700 text-white hover:bg-amber-800 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>{isLastScene ? 'Completar historia' : 'Siguiente escena'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                {sceneIdx > 0 && (
                  <button
                    type="button"
                    onClick={() => setSceneIdx((prev) => Math.max(0, prev - 1))}
                    className="min-h-[36px] w-full inline-flex items-center justify-center gap-1 px-3 py-1.5 text-[11px] font-semibold rounded-lg border border-stone-200 bg-white text-stone-600 hover:bg-stone-50 hover:text-stone-900 whitespace-nowrap cursor-pointer"
                  >
                    <ArrowLeft className="w-3 h-3" />
                    <span>Escena anterior</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Expanded image lightbox for Glossary & Mientras tanto en el mundo */}
      {expandedVisual && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={expandedVisual.title}
          className="fixed inset-0 z-50 bg-stone-950/90 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
          onClick={() => setExpandedVisual(null)}
        >
          <div
            className="w-full max-w-3xl bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 sm:px-5 py-3 border-b border-stone-200 bg-[#F3F1EC] flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h4 className="text-sm sm:text-base font-bold text-stone-900 truncate">
                  {expandedVisual.title}
                </h4>
                <div className="text-[11px] font-mono text-stone-500">
                  {expandedVisual.subtitle}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setExpandedVisual(null)}
                aria-label="Cerrar imagen ampliada"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-stone-300 bg-white text-stone-700 hover:bg-stone-100 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-[#FAF3E3] aspect-[4/3] sm:aspect-video overflow-hidden">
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
              ) : null}
            </div>
            <div className="p-4 sm:p-5 bg-white">
              <p className="text-sm text-stone-700 leading-relaxed">
                {expandedVisual.description}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
