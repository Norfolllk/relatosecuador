import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Expand, Play, Search, X } from 'lucide-react';
import { CHARACTER_LIST, CHARACTERS } from '../data/characters';
import { ALL_STORIES, UNITS } from '../data/curriculum';
import { GLOSSARY } from '../data/glossary';
import { GLOSSARY_IMAGES } from '../data/glossaryImages';
import { KEY_CONCEPT_PHOTOS } from '../data/keyConceptImages';
import {
  ConceptGalleryMatch,
  resolveSceneConceptGalleryMatches,
} from '../data/keyConceptGalleryMatch';
import { UNIT3_REST_SCENE_CONFIGS, Unit3RestSceneId } from '../data/unit3SceneVideoConfigs';
import { CharacterId, GlossaryEntry, StoryScene, TopicStory, UnitId } from '../types/curriculum';
import { SceneVideoOverride } from '../types/studio';
import { useQuadGallerySlices } from '../utils/quadGallerySlicer';
import { DEDICATED_SHOT_STAGE_OVERRIDES } from '../utils/sceneShotImages';
import { AgriAnimatedSceneId, AgriSceneVideoPlayer } from './AgriSceneVideoPlayer';
import { CharacterAvatar } from './CharacterAvatar';
import { CompanionAnimatedStage, useCompanionSpeech } from './CompanionAnimatedStage';
import { KeyConceptArtworkSvg } from './KeyConceptVisual';
import { NomadCampVideoPlayer } from './NomadCampVideoPlayer';
import { StorySceneVideoPlayer } from './StorySceneVideoPlayer';
import { TransAnimatedSceneId, TransSceneVideoPlayer } from './TransSceneVideoPlayer';
import { Unit3WorldVideoPlayer } from './Unit3WorldVideoPlayer';

interface AnimatedVideoItem {
  key: string;
  unitId: UnitId;
  storyId: string;
  storyTitle: string;
  storyCoverImage: string;
  scene: StoryScene;
  sceneIndex: number;
  sceneTotal: number;
  hasCustomVideo: boolean;
  hasDedicatedStages: boolean;
}

interface ConceptItem {
  key: string;
  unitId: UnitId;
  storyId: string;
  storyTitle: string;
  sceneId: string;
  sceneIndex: number;
  sceneTitle: string;
  conceptIndex: number;
  conceptTotal: number;
  text: string;
  photoSrc?: string;
  galleryMatch: ConceptGalleryMatch | null;
}

const UNIT_NUMBERS: Record<UnitId, number> = {
  u3: 3,
  u4: 4,
  u5: 5,
  u6: 6,
};

function entryUnits(unitRef: string): UnitId[] {
  const matched: UnitId[] = [];
  (['u3', 'u4', 'u5', 'u6'] as UnitId[]).forEach((uid) => {
    const num = UNIT_NUMBERS[uid];
    if (new RegExp(`\\b${num}\\b`).test(unitRef.split('·')[0] ?? '')) {
      matched.push(uid);
    }
  });
  return matched.length > 0 ? matched : ['u3'];
}

interface CharactersGlossaryViewProps {
  stories?: TopicStory[];
  conceptImageOverrides?: Record<string, string>;
  glossaryImageOverrides?: Record<string, string>;
  sceneVideoOverrides?: Record<string, SceneVideoOverride>;
}

export const CharactersGlossaryView: React.FC<CharactersGlossaryViewProps> = ({
  stories = ALL_STORIES,
  conceptImageOverrides = {},
  glossaryImageOverrides = {},
  sceneVideoOverrides = {},
}) => {
  const [termFilter, setTermFilter] = useState('');
  const [openGlossaryUnits, setOpenGlossaryUnits] = useState<UnitId[]>([]);
  const [conceptFilter, setConceptFilter] = useState('');
  const [openConceptUnits, setOpenConceptUnits] = useState<UnitId[]>([]);
  const [videoFilter, setVideoFilter] = useState('');
  const [openVideoUnits, setOpenVideoUnits] = useState<UnitId[]>([]);
  const [failedGlossaryImgs, setFailedGlossaryImgs] = useState<Record<string, boolean>>({});
  const [failedConceptImgs, setFailedConceptImgs] = useState<Record<string, boolean>>({});
  const [failedVideoImgs, setFailedVideoImgs] = useState<Record<string, boolean>>({});
  const [activeVideoHotspotId, setActiveVideoHotspotId] = useState<string | null>(null);
  const [expandedVisual, setExpandedVisual] = useState<{
    src?: string;
    svgConcept?: { seedKey: string; conceptText: string };
    title: string;
    subtitle: string;
    description: string;
  } | null>(null);
  const [expandedVideo, setExpandedVideo] = useState<AnimatedVideoItem | null>(null);
  const [expandedCompanionId, setExpandedCompanionId] = useState<CharacterId | null>(null);
  const { speakingId, toggleSpeak, stopSpeech } = useCompanionSpeech();

  useEffect(() => {
    if (!expandedVisual && !expandedVideo && !expandedCompanionId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setExpandedVisual(null);
        setExpandedVideo(null);
        setExpandedCompanionId(null);
        setActiveVideoHotspotId(null);
        stopSpeech();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [expandedVisual, expandedVideo, expandedCompanionId, stopSpeech]);

  const allConcepts = useMemo<ConceptItem[]>(() => {
    const list: ConceptItem[] = [];
    for (const story of stories) {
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
            unitId: story.unitId,
            storyId: story.id,
            storyTitle: story.title,
            sceneId: scene.id,
            sceneIndex: sceneIdx,
            sceneTitle: scene.title,
            conceptIndex: kcIdx,
            conceptTotal: scene.keyConcepts.length,
            text,
            photoSrc,
            galleryMatch: photoSrc ? null : matches[kcIdx] ?? null,
          });
        });
      });
    }
    return list;
  }, [stories, conceptImageOverrides]);

  const allVideos = useMemo<AnimatedVideoItem[]>(() => {
    const list: AnimatedVideoItem[] = [];
    for (const story of stories) {
      story.scenes.forEach((scene, sceneIdx) => {
        const hasCustomVideo = Boolean(sceneVideoOverrides[scene.id]?.customVideoUrl?.trim());
        const hasDedicatedStages = Boolean(DEDICATED_SHOT_STAGE_OVERRIDES[scene.id]);
        list.push({
          key: scene.id,
          unitId: story.unitId,
          storyId: story.id,
          storyTitle: story.title,
          storyCoverImage: story.coverImage ?? '',
          scene,
          sceneIndex: sceneIdx,
          sceneTotal: story.scenes.length,
          hasCustomVideo,
          hasDedicatedStages,
        });
      });
    }
    return list;
  }, [stories, sceneVideoOverrides]);

  const hasTermQuery = termFilter.trim().length > 0;
  const hasConceptQuery = conceptFilter.trim().length > 0;
  const hasVideoQuery = videoFilter.trim().length > 0;

  // Lazy-slice only the gallery sheets belonging to currently expanded (or searched) concept units
  const visibleQuadSources = useMemo(() => {
    const activeUnitSet = new Set<UnitId>(
      hasConceptQuery ? (['u3', 'u4', 'u5', 'u6'] as UnitId[]) : openConceptUnits
    );
    const srcs = new Set<string>();
    for (const c of allConcepts) {
      if (!c.photoSrc && c.galleryMatch && activeUnitSet.has(c.unitId)) {
        srcs.add(c.galleryMatch.quadSrc);
      }
    }
    return Array.from(srcs);
  }, [allConcepts, hasConceptQuery, openConceptUnits]);

  const { slicesBySrc } = useQuadGallerySlices(visibleQuadSources);

  const groupedGlossary = useMemo(() => {
    const q = termFilter.trim().toLowerCase();
    return UNITS.map((unit) => {
      const entries = GLOSSARY.filter((entry) => {
        const belongsToUnit = entryUnits(entry.unitRef).includes(unit.id);
        const matchesText =
          !q ||
          entry.term.toLowerCase().includes(q) ||
          entry.definition.toLowerCase().includes(q) ||
          entry.unitRef.toLowerCase().includes(q);
        return belongsToUnit && matchesText;
      });
      return { unit, entries };
    }).filter((g) => !hasTermQuery || g.entries.length > 0);
  }, [termFilter, hasTermQuery]);

  const groupedConcepts = useMemo(() => {
    const q = conceptFilter.trim().toLowerCase();
    return UNITS.map((unit) => {
      const items = allConcepts.filter((item) => {
        const belongsToUnit = item.unitId === unit.id;
        const matchesText =
          !q ||
          item.text.toLowerCase().includes(q) ||
          item.storyTitle.toLowerCase().includes(q) ||
          item.sceneTitle.toLowerCase().includes(q);
        return belongsToUnit && matchesText;
      });
      const illustratedCount = items.filter(
        (it) => Boolean(it.photoSrc || it.galleryMatch)
      ).length;
      const pendingCount = items.length - illustratedCount;
      return { unit, items, illustratedCount, pendingCount };
    }).filter((g) => !hasConceptQuery || g.items.length > 0);
  }, [allConcepts, conceptFilter, hasConceptQuery]);

  const groupedVideos = useMemo(() => {
    const q = videoFilter.trim().toLowerCase();
    return UNITS.map((unit) => {
      const items = allVideos.filter((item) => {
        const belongsToUnit = item.unitId === unit.id;
        const matchesText =
          !q ||
          item.scene.title.toLowerCase().includes(q) ||
          item.scene.artworkCaption.toLowerCase().includes(q) ||
          item.storyTitle.toLowerCase().includes(q);
        return belongsToUnit && matchesText;
      });
      return { unit, items };
    }).filter((g) => !hasVideoQuery || g.items.length > 0);
  }, [allVideos, videoFilter, hasVideoQuery]);

  const toggleGlossaryUnit = (unitId: UnitId) => {
    setOpenGlossaryUnits((prev) =>
      prev.includes(unitId) ? prev.filter((id) => id !== unitId) : [...prev, unitId]
    );
  };

  const toggleConceptUnit = (unitId: UnitId) => {
    setOpenConceptUnits((prev) =>
      prev.includes(unitId) ? prev.filter((id) => id !== unitId) : [...prev, unitId]
    );
  };

  const toggleVideoUnit = (unitId: UnitId) => {
    setOpenVideoUnits((prev) =>
      prev.includes(unitId) ? prev.filter((id) => id !== unitId) : [...prev, unitId]
    );
  };

  const allGlossaryOpen = openGlossaryUnits.length === UNITS.length;
  const allConceptsOpen = openConceptUnits.length === UNITS.length;
  const allVideosOpen = openVideoUnits.length === UNITS.length;

  const renderGlossaryCard = (entry: GlossaryEntry, unitId: UnitId) => {
    const imgSrc = glossaryImageOverrides[entry.term] || GLOSSARY_IMAGES[entry.term];
    const imgFailed = Boolean(failedGlossaryImgs[entry.term]);
    return (
      <article
        key={`${unitId}-${entry.term}`}
        className="bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col"
      >
        {imgSrc && !imgFailed ? (
          <button
            type="button"
            onClick={() =>
              setExpandedVisual({
                src: imgSrc,
                title: entry.term,
                subtitle: entry.unitRef,
                description: entry.definition,
              })
            }
            aria-label={`Ampliar imagen de ${entry.term}`}
            className="group relative w-full aspect-[4/3] bg-[#F8F2E4] overflow-hidden border-b border-stone-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-700"
          >
            <img
              src={imgSrc}
              alt={`Ilustración de ${entry.term}`}
              referrerPolicy="no-referrer"
              onError={() =>
                setFailedGlossaryImgs((prev) => ({ ...prev, [entry.term]: true }))
              }
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
            />
            <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-[#2F2118]/12" />
            <span className="absolute right-1.5 bottom-1.5 w-6 h-6 rounded-md bg-white/95 text-stone-800 flex items-center justify-center shadow-xs group-hover:bg-amber-50">
              <Expand className="w-3 h-3" />
            </span>
          </button>
        ) : (
          <div className="w-full aspect-[4/3] bg-[#F8F2E4] border-b border-stone-200 p-1.5">
            <KeyConceptArtworkSvg
              seedKey={`glossary::${entry.term}`}
              conceptText={`${entry.term} ${entry.definition}`}
              className="w-full h-full"
              animated={false}
            />
          </div>
        )}
        <div className="p-2.5 sm:p-3 space-y-1 flex-1 flex flex-col justify-between">
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-stone-900 leading-snug">{entry.term}</h4>
            <p className="text-[11px] text-stone-600 leading-snug">{entry.definition}</p>
          </div>
          <span className="font-mono text-[10px] text-stone-500 pt-1 tabular-nums">
            {entry.unitRef}
          </span>
        </div>
      </article>
    );
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-14">
      {/* Characters Section */}
      <div className="space-y-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-amber-800">Tus acompañantes de lectura</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 mt-1 text-balance">
            Conoce a los personajes que explican cada historia
          </h2>
          <p className="text-sm sm:text-base text-stone-600 mt-2">
            Cada personaje traduce las ideas del texto escolar en relatos cercanos, ejemplos claros y
            preguntas para pensar juntos.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {CHARACTER_LIST.map((char) => {
            const isSpeaking = speakingId === char.id;
            return (
              <article
                key={char.id}
                className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-xs flex flex-col"
              >
                <CompanionAnimatedStage
                  characterId={char.id}
                  speaking={isSpeaking}
                  onToggleSpeak={() => toggleSpeak(char.id)}
                  onExpand={() => setExpandedCompanionId(char.id)}
                />
                <div className="p-4 sm:p-5 flex items-start gap-3.5 flex-1">
                  <CharacterAvatar characterId={char.id} size="md" animated speaking={isSpeaking} />
                  <div className="space-y-1 min-w-0">
                    <div className="text-xs text-stone-500">{char.role}</div>
                    <h3 className="text-lg font-bold text-stone-900 leading-tight">{char.name}</h3>
                    <p className="text-xs font-medium text-amber-800">{char.specialty}</p>
                    <p className="text-sm text-stone-600 leading-relaxed pt-1">«{char.greeting}»</p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Glossary Section: Palabras clave (collapsible unit groups + 5-column grid) */}
      <div className="pt-8 border-t border-stone-200 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-amber-800">Vocabulario esencial del libro</p>
            <h2 className="text-2xl font-bold text-stone-900 mt-1">
              Glosario ilustrado de palabras clave
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 mt-1">
              Haz clic en cada unidad para desplegar su cuadrícula de palabras clave e ilustraciones.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                setOpenGlossaryUnits(allGlossaryOpen ? [] : UNITS.map((u) => u.id))
              }
              className="min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-xl border border-stone-200 bg-white text-stone-700 hover:border-amber-600 hover:text-amber-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {allGlossaryOpen ? 'Contraer todas' : 'Expandir todas'}
            </button>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={termFilter}
                onChange={(e) => setTermFilter(e.target.value)}
                placeholder="Buscar palabra del glosario..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-stone-200 rounded-xl focus:outline-none focus:border-amber-700"
              />
            </div>
          </div>
        </div>

        {groupedGlossary.length > 0 ? (
          <div className="space-y-3">
            {groupedGlossary.map(({ unit, entries }) => {
              const isOpen = hasTermQuery || openGlossaryUnits.includes(unit.id);
              return (
                <div
                  key={unit.id}
                  className="bg-white border border-stone-200 rounded-2xl overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggleGlossaryUnit(unit.id)}
                    aria-expanded={isOpen}
                    className={`w-full min-h-[60px] px-4 sm:px-5 py-3 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-700 ${
                      isOpen ? 'bg-[#FAF7F0] border-b border-stone-200' : 'hover:bg-[#FAF9F6]'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <img
                        src={unit.coverImage}
                        alt={`Portada de ${unit.title}`}
                        referrerPolicy="no-referrer"
                        className="w-12 h-9 rounded-lg object-cover border border-stone-200 shrink-0 hidden sm:block"
                      />
                      <div className="min-w-0">
                        <div className="text-sm sm:text-base font-bold text-stone-900 truncate">
                          Unidad {unit.number} · {unit.title}
                        </div>
                        <div className="text-xs text-stone-500 flex flex-wrap items-center gap-1.5 tabular-nums">
                          <span className="font-mono">{unit.pages}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {entries.length} {entries.length === 1 ? 'palabra clave' : 'palabras clave'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 shrink-0 whitespace-nowrap">
                      <span>{isOpen ? 'Ocultar' : 'Desplegar'}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="p-4 sm:p-5 bg-[#FAF9F6]/60 storybook-reveal">
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                        {entries.map((entry) => renderGlossaryCard(entry, unit.id))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white border border-stone-200 rounded-2xl p-6 text-sm text-stone-600">
            No se encontraron palabras clave con esa búsqueda.
          </div>
        )}
      </div>

      {/* New Section: Glosario ilustrado de Conceptos clave (collapsible unit groups + 5-column grid) */}
      <div className="pt-8 border-t border-stone-200 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-amber-800">Ideas esenciales de cada escena</p>
            <h2 className="text-2xl font-bold text-stone-900 mt-1">
              Glosario ilustrado de Conceptos clave
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 mt-1">
              Reúne láminas propias y escenas relacionadas de las galerías. Los conceptos sin
              ilustración relacionada conservan el diseño simple para identificar lo pendiente.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                setOpenConceptUnits(allConceptsOpen ? [] : UNITS.map((u) => u.id))
              }
              className="min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-xl border border-stone-200 bg-white text-stone-700 hover:border-amber-600 hover:text-amber-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {allConceptsOpen ? 'Contraer todas' : 'Expandir todas'}
            </button>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={conceptFilter}
                onChange={(e) => setConceptFilter(e.target.value)}
                placeholder="Buscar concepto clave..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-stone-200 rounded-xl focus:outline-none focus:border-amber-700"
              />
            </div>
          </div>
        </div>

        {groupedConcepts.length > 0 ? (
          <div className="space-y-3">
            {groupedConcepts.map(({ unit, items, illustratedCount, pendingCount }) => {
              const isOpen = hasConceptQuery || openConceptUnits.includes(unit.id);
              return (
                <div
                  key={unit.id}
                  className="bg-white border border-stone-200 rounded-2xl overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggleConceptUnit(unit.id)}
                    aria-expanded={isOpen}
                    className={`w-full min-h-[60px] px-4 sm:px-5 py-3 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-700 ${
                      isOpen ? 'bg-[#FAF7F0] border-b border-stone-200' : 'hover:bg-[#FAF9F6]'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <img
                        src={unit.coverImage}
                        alt={`Portada de ${unit.title}`}
                        referrerPolicy="no-referrer"
                        className="w-12 h-9 rounded-lg object-cover border border-stone-200 shrink-0 hidden sm:block"
                      />
                      <div className="min-w-0">
                        <div className="text-sm sm:text-base font-bold text-stone-900 truncate">
                          Unidad {unit.number} · {unit.title}
                        </div>
                        <div className="text-xs text-stone-500 flex flex-wrap items-center gap-1.5 tabular-nums">
                          <span className="font-mono">{unit.pages}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {items.length} conceptos clave
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-emerald-800 font-medium">
                            {illustratedCount} ilustrados
                          </span>
                          {pendingCount > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-stone-600">
                                {pendingCount} por ilustrar
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 shrink-0 whitespace-nowrap">
                      <span>{isOpen ? 'Ocultar' : 'Desplegar'}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="p-4 sm:p-5 bg-[#FAF9F6]/60 storybook-reveal">
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                        {items.map((item) => {
                          const galSlice = item.galleryMatch
                            ? slicesBySrc[item.galleryMatch.quadSrc]?.[
                                item.galleryMatch.quadrant
                              ]
                            : undefined;
                          const resolvedSrc = !failedConceptImgs[item.key]
                            ? item.photoSrc ?? galSlice
                            : undefined;
                          const isDedicated = Boolean(item.photoSrc);
                          const isFromGallery = !isDedicated && Boolean(galSlice);
                          const hasIllustration = isDedicated || Boolean(item.galleryMatch);

                          return (
                            <article
                              key={item.key}
                              className={`bg-white rounded-xl overflow-hidden flex flex-col border ${
                                hasIllustration
                                  ? 'border-stone-200'
                                  : 'border-dashed border-stone-300'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedVisual({
                                    src: resolvedSrc,
                                    svgConcept: resolvedSrc
                                      ? undefined
                                      : { seedKey: item.key, conceptText: item.text },
                                    title: `Concepto ${item.conceptIndex + 1} de ${item.conceptTotal}`,
                                    subtitle: `${item.storyTitle} · Escena ${item.sceneIndex + 1}: ${item.sceneTitle}`,
                                    description: item.text,
                                  })
                                }
                                aria-label={`Ampliar lámina de ${item.sceneTitle}, concepto ${item.conceptIndex + 1}`}
                                className={`group relative w-full aspect-[4/3] bg-[#F8F2E4] overflow-hidden border-b border-stone-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-700 ${
                                  isFromGallery ? 'p-1.5' : ''
                                }`}
                              >
                                {resolvedSrc ? (
                                  <img
                                    src={resolvedSrc}
                                    alt={`Ilustración de ${item.text}`}
                                    referrerPolicy="no-referrer"
                                    onError={() =>
                                      setFailedConceptImgs((prev) => ({
                                        ...prev,
                                        [item.key]: true,
                                      }))
                                    }
                                    className={`w-full h-full ${
                                      isFromGallery
                                        ? 'object-cover ring-1 ring-[#3A2A1E]/70'
                                        : 'object-contain'
                                    }`}
                                  />
                                ) : item.galleryMatch && !failedConceptImgs[item.key] ? (
                                  <div className="w-full h-full bg-[#F8F2E4]" />
                                ) : (
                                  <KeyConceptArtworkSvg
                                    seedKey={item.key}
                                    conceptText={item.text}
                                    className="w-full h-full"
                                    animated={false}
                                  />
                                )}
                                {!isFromGallery && (
                                  <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-[#2F2118]/12" />
                                )}
                                <span className="absolute right-1.5 bottom-1.5 w-6 h-6 rounded-md bg-white/95 text-stone-800 flex items-center justify-center shadow-xs group-hover:bg-amber-50">
                                  <Expand className="w-3 h-3" />
                                </span>
                              </button>

                              <div className="p-2.5 sm:p-3 space-y-1 flex-1 flex flex-col justify-between">
                                <div className="space-y-1">
                                  <div className="text-[10px] text-amber-800 font-semibold leading-tight truncate tabular-nums">
                                    Esc. {item.sceneIndex + 1} · {item.conceptIndex + 1}/{item.conceptTotal}
                                    {!hasIllustration && (
                                      <span className="text-stone-500 font-normal"> · Pendiente</span>
                                    )}
                                  </div>
                                  <p className="text-[11px] text-stone-800 leading-snug">
                                    {item.text}
                                  </p>
                                </div>
                                <div className="text-[10px] text-stone-500 pt-1 line-clamp-1">
                                  {item.storyTitle}
                                </div>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white border border-stone-200 rounded-2xl p-6 text-sm text-stone-600">
            No se encontraron conceptos clave con esa búsqueda.
          </div>
        )}
      </div>

      {/* New Section: Glosario ilustrado animado (collapsible unit groups + 5-column video grid) */}
      <div className="pt-8 border-t border-stone-200 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-amber-800">Videos narrados y animados por escena</p>
            <h2 className="text-2xl font-bold text-stone-900 mt-1">
              Glosario ilustrado animado
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 mt-1">
              Haz clic en cada unidad para desplegar todos los videos de las escenas y abrirlos en
              su reproductor animado.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                setOpenVideoUnits(allVideosOpen ? [] : UNITS.map((u) => u.id))
              }
              className="min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-xl border border-stone-200 bg-white text-stone-700 hover:border-amber-600 hover:text-amber-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {allVideosOpen ? 'Contraer todas' : 'Expandir todas'}
            </button>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={videoFilter}
                onChange={(e) => setVideoFilter(e.target.value)}
                placeholder="Buscar video o escena..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-stone-200 rounded-xl focus:outline-none focus:border-amber-700"
              />
            </div>
          </div>
        </div>

        {groupedVideos.length > 0 ? (
          <div className="space-y-3">
            {groupedVideos.map(({ unit, items }) => {
              const isOpen = hasVideoQuery || openVideoUnits.includes(unit.id);
              return (
                <div
                  key={unit.id}
                  className="bg-white border border-stone-200 rounded-2xl overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggleVideoUnit(unit.id)}
                    aria-expanded={isOpen}
                    className={`w-full min-h-[60px] px-4 sm:px-5 py-3 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-700 ${
                      isOpen ? 'bg-[#FAF7F0] border-b border-stone-200' : 'hover:bg-[#FAF9F6]'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <img
                        src={unit.coverImage}
                        alt={`Portada de ${unit.title}`}
                        referrerPolicy="no-referrer"
                        className="w-12 h-9 rounded-lg object-cover border border-stone-200 shrink-0 hidden sm:block"
                      />
                      <div className="min-w-0">
                        <div className="text-sm sm:text-base font-bold text-stone-900 truncate">
                          Unidad {unit.number} · {unit.title}
                        </div>
                        <div className="text-xs text-stone-500 flex flex-wrap items-center gap-1.5 tabular-nums">
                          <span className="font-mono">{unit.pages}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {items.length} {items.length === 1 ? 'video' : 'videos'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 shrink-0 whitespace-nowrap">
                      <span>{isOpen ? 'Ocultar' : 'Desplegar'}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="p-4 sm:p-5 bg-[#FAF9F6]/60 storybook-reveal">
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                        {items.map((item) => {
                          const thumbSrc = !failedVideoImgs[item.key]
                            ? item.scene.artworkSrc || item.storyCoverImage || unit.coverImage
                            : unit.coverImage;
                          return (
                            <article
                              key={item.key}
                              className="bg-white rounded-xl overflow-hidden flex flex-col border border-stone-200"
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveVideoHotspotId(null);
                                  setExpandedVideo(item);
                                }}
                                aria-label={`Reproducir video de ${item.scene.title}`}
                                className="group relative w-full aspect-[4/3] bg-[#F8F2E4] overflow-hidden border-b border-stone-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-700"
                              >
                                <img
                                  src={thumbSrc}
                                  alt={`Escena ${item.scene.title}`}
                                  referrerPolicy="no-referrer"
                                  onError={() =>
                                    setFailedVideoImgs((prev) => ({
                                      ...prev,
                                      [item.key]: true,
                                    }))
                                  }
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                                />
                                <div className="pointer-events-none absolute inset-0 bg-stone-950/20 group-hover:bg-stone-950/30 transition-colors" />
                                <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-[#2F2118]/12" />
                                <span className="absolute inset-0 flex items-center justify-center">
                                  <span className="w-10 h-10 rounded-full bg-white/95 text-amber-800 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                                    <Play className="w-4 h-4 fill-current ml-0.5" />
                                  </span>
                                </span>
                              </button>

                              <div className="p-2.5 sm:p-3 space-y-1 flex-1 flex flex-col justify-between">
                                <div className="space-y-1">
                                  <div className="text-[10px] text-amber-800 font-semibold leading-tight truncate tabular-nums">
                                    Esc. {item.sceneIndex + 1}/{item.sceneTotal}
                                    {item.hasCustomVideo && (
                                      <span className="text-emerald-800"> · Video propio</span>
                                    )}
                                  </div>
                                  <h4 className="text-xs font-bold text-stone-900 leading-snug line-clamp-2">
                                    {item.scene.title}
                                  </h4>
                                </div>
                                <div className="text-[10px] text-stone-500 pt-1 line-clamp-1">
                                  {item.storyTitle}
                                </div>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white border border-stone-200 rounded-2xl p-6 text-sm text-stone-600">
            No se encontraron videos con esa búsqueda.
          </div>
        )}
      </div>

      {/* Expanded image lightbox */}
      {expandedVisual && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={expandedVisual.title}
          onClick={() => setExpandedVisual(null)}
          className="fixed inset-0 z-50 bg-stone-950/80 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-stone-200 rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl storybook-reveal"
          >
            <div className="relative bg-[#F8F2E4] aspect-[4/3] w-full overflow-hidden">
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
                  animated={false}
                />
              ) : null}
              <button
                type="button"
                onClick={() => setExpandedVisual(null)}
                aria-label="Cerrar vista ampliada"
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 text-stone-900 border border-stone-200 flex items-center justify-center hover:bg-amber-50 cursor-pointer shadow-sm"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-1.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-lg font-bold text-stone-900">{expandedVisual.title}</h3>
                <span className="text-xs font-mono text-stone-500">
                  {expandedVisual.subtitle}
                </span>
              </div>
              <p className="text-sm text-stone-700 leading-relaxed">
                {expandedVisual.description}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Expanded animated video modal */}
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
            className="bg-white border border-stone-200 rounded-2xl max-w-4xl w-full overflow-hidden shadow-2xl storybook-reveal my-auto"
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

      {/* Expanded companion animated showcase modal */}
      {expandedCompanionId && (() => {
        const comp = CHARACTERS[expandedCompanionId];
        const isSpeaking = speakingId === comp.id;
        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Escena animada de ${comp.name}`}
            onClick={() => {
              setExpandedCompanionId(null);
              stopSpeech();
            }}
            className="fixed inset-0 z-50 bg-stone-950/85 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white border border-stone-200 rounded-2xl max-w-4xl w-full overflow-hidden shadow-2xl storybook-reveal my-auto"
            >
              <div className="flex items-start justify-between gap-3 px-4 sm:px-5 py-3.5 bg-[#FAF7F0] border-b border-stone-200">
                <div className="min-w-0">
                  <div className="text-xs text-amber-800 font-semibold truncate">{comp.role}</div>
                  <h3 className="text-base sm:text-lg font-bold text-stone-900 truncate">
                    {comp.name} · {comp.specialty}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setExpandedCompanionId(null);
                    stopSpeech();
                  }}
                  aria-label="Cerrar escena del personaje"
                  className="w-9 h-9 rounded-full bg-white text-stone-900 border border-stone-200 flex items-center justify-center hover:bg-amber-50 cursor-pointer shrink-0 shadow-xs"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <CompanionAnimatedStage
                characterId={comp.id}
                speaking={isSpeaking}
                onToggleSpeak={() => toggleSpeak(comp.id)}
                expanded
              />
              <div className="p-4 sm:p-5 flex items-center gap-4 bg-white border-t border-stone-200">
                <CharacterAvatar characterId={comp.id} size="md" animated speaking={isSpeaking} />
                <p className="text-sm sm:text-base text-stone-700 leading-relaxed">
                  «{comp.greeting}»
                </p>
              </div>
            </div>
          </div>
        );
      })()}
    </section>
  );
};
