import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  FileText,
  Film,
  Gamepad2,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Sliders,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ALL_IMAGE_ASSETS } from '../data/allImageAssets';
import { CHARACTERS } from '../data/characters';
import { UNITS } from '../data/curriculum';
import { DIAGRAM_VISUAL_LIST } from '../data/diagramImages';
import { GLOSSARY } from '../data/glossary';
import { GLOSSARY_IMAGES } from '../data/glossaryImages';
import {
  computeConceptCoverageByUnit,
  computeGlossaryCoverage,
} from '../data/contentCoverage';
import { resolveSceneConceptGalleryMatches } from '../data/keyConceptGalleryMatch';
import { KEY_CONCEPT_PHOTOS } from '../data/keyConceptImages';
import { TOPIC_GAMES } from '../data/topicGamesData';
import { UNIT3_REST_SCENE_CONFIGS } from '../data/unit3SceneVideoConfigs';
import { useQuadGallerySlices } from '../utils/quadGallerySlicer';
import { CharacterId, TopicStory, UnitId } from '../types/curriculum';
import {
  CustomGame,
  GameKind,
  MatchPairItem,
  SceneOverride,
  SceneVideoOverride,
  SequenceStepItem,
  StoryOverride,
  TriviaItem,
  VideoAmbientKind,
  VideoShotOverride,
} from '../types/studio';
import { ZipProgress } from '../utils/downloadImagesZip';
import {
  buildUpdatedMarkdownScript,
  downloadTextFile,
  extractConceptImageOverrides,
  getUnitCoverageStats,
} from '../utils/studioStore';
import { CharacterAvatar } from './CharacterAvatar';
import { GamePlayer } from './GamePlayer';
import { KeyConceptVisual } from './KeyConceptVisual';
import { SceneArtwork } from './SceneArtwork';
import {
  buildDefaultShotDrafts,
  detectAmbientKind,
  StorySceneVideoPlayer,
} from './StorySceneVideoPlayer';
import { DeveloperAtlasTab } from './DeveloperAtlasTab';
import { DeveloperGalleryTab } from './DeveloperGalleryTab';
import { DeveloperMediaTab, DeveloperMediaTools } from './DeveloperMediaTools';
import { DeveloperMediatecaTab } from './DeveloperMediatecaTab';
import { DeveloperReferenceDocsTab } from './DeveloperReferenceDocsTab';
import { DeveloperStructureTab } from './DeveloperStructureTab';
import { DeveloperTimelineMapTab } from './DeveloperTimelineMapTab';

export type DeveloperTab =
  | 'overview'
  | 'editor'
  | 'videos'
  | 'games'
  | 'assets'
  | 'atlas'
  | 'timeline-map'
  | 'mediateca'
  | 'docs'
  | 'structure'
  | DeveloperMediaTab;

interface DeveloperStudioViewProps {
  activeTab: DeveloperTab;
  onChangeTab: (tab: DeveloperTab) => void;
  baseStories: TopicStory[];
  effectiveStories: TopicStory[];
  storyOverrides: Record<string, StoryOverride>;
  onSaveStoryOverride: (storyId: string, override: StoryOverride) => void;
  onResetStoryOverride: (storyId: string, sceneId?: string) => void;
  glossaryImageOverrides?: Record<string, string>;
  onSaveGlossaryImage?: (term: string, src: string) => void;
  onResetGlossaryImage?: (term: string) => void;
  sceneVideoOverrides?: Record<string, SceneVideoOverride>;
  onSaveSceneVideoOverride?: (sceneId: string, override: SceneVideoOverride) => void;
  onResetSceneVideoOverride?: (sceneId: string) => void;
  games: CustomGame[];
  onSaveGame: (game: CustomGame) => void;
  onDeleteGame: (gameId: string) => void;
  onOpenStoryPreview: (story: TopicStory) => void;
  onDownloadZip: () => void;
  zipProgress: ZipProgress | null;
  onExportStudioJson: () => void;
  onImportStudioJson: (jsonText: string) => { ok: boolean; message: string };
  onLogout?: () => void;
  studentsCount?: number;
  quizzesCount?: number;
  quizSubmissionsCount?: number;
  arcsSubmissionsCount?: number;
}

type GalleryPickerTarget =
  | { kind: 'cover' }
  | { kind: 'scene' }
  | { kind: 'concept'; index: number }
  | { kind: 'glossary'; term: string }
  | null;

interface DevNotice {
  id: number;
  title: string;
  detail: string;
  tone: 'success' | 'info' | 'warning';
  time: string;
}

export const DeveloperStudioView: React.FC<DeveloperStudioViewProps> = ({
  activeTab,
  onChangeTab,
  baseStories,
  effectiveStories,
  storyOverrides,
  onSaveStoryOverride,
  onResetStoryOverride,
  glossaryImageOverrides = {},
  onSaveGlossaryImage,
  onResetGlossaryImage,
  sceneVideoOverrides = {},
  onSaveSceneVideoOverride,
  onResetSceneVideoOverride,
  games,
  onSaveGame,
  onDeleteGame,
  onOpenStoryPreview,
  onDownloadZip,
  zipProgress,
  onExportStudioJson,
  onImportStudioJson,
  onLogout,
  studentsCount = 0,
  quizzesCount = 0,
  quizSubmissionsCount = 0,
  arcsSubmissionsCount = 0,
}) => {
  const [selectedUnit, setSelectedUnit] = useState<UnitId>('u4');
  const storiesInUnit = useMemo(
    () => effectiveStories.filter((s) => s.unitId === selectedUnit),
    [effectiveStories, selectedUnit]
  );
  const [selectedStoryId, setSelectedStoryId] = useState<string>(
    storiesInUnit[0]?.id ?? effectiveStories[0]?.id ?? ''
  );
  const [selectedTarget, setSelectedTarget] = useState<'cover' | string>('cover');

  const selectedStory =
    effectiveStories.find((s) => s.id === selectedStoryId) ??
    storiesInUnit[0] ??
    effectiveStories[0];
  const baseStory = baseStories.find((s) => s.id === selectedStory?.id) ?? selectedStory;

  useEffect(() => {
    if (!storiesInUnit.some((s) => s.id === selectedStoryId) && storiesInUnit[0]) {
      setSelectedStoryId(storiesInUnit[0].id);
      setSelectedTarget('cover');
    }
  }, [selectedUnit, storiesInUnit, selectedStoryId]);

  const selectedScene =
    selectedTarget === 'cover'
      ? null
      : selectedStory?.scenes.find((sc) => sc.id === selectedTarget) ??
        selectedStory?.scenes[0] ??
        null;

  const selectedSceneIndex = selectedScene && selectedStory
    ? Math.max(0, selectedStory.scenes.findIndex((sc) => sc.id === selectedScene.id))
    : 0;

  const selectedSceneConceptMatches = useMemo(() => {
    if (!selectedScene || !selectedStory) return [];
    const skipIndices = new Set<number>();
    selectedScene.keyConcepts.forEach((_, kcIdx) => {
      if (KEY_CONCEPT_PHOTOS[`${selectedScene.id}::${kcIdx}`]) {
        skipIndices.add(kcIdx);
      }
    });
    return resolveSceneConceptGalleryMatches(
      selectedStory.id,
      selectedSceneIndex,
      selectedScene.keyConcepts,
      skipIndices
    );
  }, [selectedStory, selectedScene, selectedSceneIndex]);

  const selectedSceneQuadSources = useMemo(() => {
    const set = new Set<string>();
    selectedSceneConceptMatches.forEach((m) => {
      if (m) set.add(m.quadSrc);
    });
    return Array.from(set);
  }, [selectedSceneConceptMatches]);

  const { slicesBySrc: devConceptSlicesBySrc } = useQuadGallerySlices(
    selectedSceneQuadSources
  );

  const [draftStoryTitle, setDraftStoryTitle] = useState('');
  const [draftStorySubtitle, setDraftStorySubtitle] = useState('');
  const [draftStorySummary, setDraftStorySummary] = useState('');
  const [draftCoverImage, setDraftCoverImage] = useState('');

  const [draftSceneTitle, setDraftSceneTitle] = useState('');
  const [draftSceneChar, setDraftSceneChar] = useState<CharacterId>('amaru');
  const [draftSceneLine, setDraftSceneLine] = useState('');
  const [draftSceneNarration, setDraftSceneNarration] = useState('');
  const [draftSceneConcepts, setDraftSceneConcepts] = useState<string[]>([]);
  const [draftConceptImages, setDraftConceptImages] = useState<Record<number, string>>({});
  const [draftSceneCaption, setDraftSceneCaption] = useState('');
  const [draftSceneArtworkSrc, setDraftSceneArtworkSrc] = useState('');
  const [draftUseSvg, setDraftUseSvg] = useState(false);

  const [galleryTarget, setGalleryTarget] = useState<GalleryPickerTarget>(null);
  const [galleryQuery, setGalleryQuery] = useState('');
  const [glossaryManagerQuery, setGlossaryManagerQuery] = useState('');
  const [isDirty, setIsDirty] = useState(false);
  const [notice, setNotice] = useState<DevNotice | null>(null);
  const [importStatus, setImportStatus] = useState<string | null>(null);

  // Video studio state
  const allVideoSceneItems = useMemo(() => {
    const u3CustomSet = new Set([
      'u3-agri-1',
      'u3-agri-2',
      'u3-agri-3',
      'u3-agri-4',
      'u3-agri-5',
      'u3-trans-1',
      'u3-trans-2',
      'u3-trans-3',
      'u3-trans-4',
      'u3-trans-5',
      ...Object.keys(UNIT3_REST_SCENE_CONFIGS),
    ]);
    return effectiveStories.flatMap((story) =>
      story.scenes.map((scene, idx) => ({
        story,
        scene,
        sceneNumber: idx + 1,
        isUnit3Custom: u3CustomSet.has(scene.id),
      }))
    );
  }, [effectiveStories]);

  const [videoUnitFilter, setVideoUnitFilter] = useState<UnitId | 'all'>('all');
  const [videoQuery, setVideoQuery] = useState('');
  const [selectedVideoSceneId, setSelectedVideoSceneId] = useState<string>(
    allVideoSceneItems[0]?.scene.id ?? ''
  );

  const selectedVideoItem = useMemo(
    () =>
      allVideoSceneItems.find((it) => it.scene.id === selectedVideoSceneId) ??
      allVideoSceneItems[0],
    [allVideoSceneItems, selectedVideoSceneId]
  );

  const [draftVideoUrl, setDraftVideoUrl] = useState('');
  const [draftVideoName, setDraftVideoName] = useState('');
  const [draftVideoAmbient, setDraftVideoAmbient] = useState<VideoAmbientKind>('highlands');
  const [draftVideoScale, setDraftVideoScale] = useState<number>(1);
  const [draftVideoSunbeams, setDraftVideoSunbeams] = useState(true);
  const [draftVideoMist, setDraftVideoMist] = useState(true);
  const [draftVideoMotes, setDraftVideoMotes] = useState(true);
  const [draftVideoBirds, setDraftVideoBirds] = useState(true);
  const [draftVideoShots, setDraftVideoShots] = useState<VideoShotOverride[]>([]);
  const [videoDirty, setVideoDirty] = useState(false);

  const pushNotice = (
    title: string,
    detail: string,
    tone: 'success' | 'info' | 'warning' = 'success'
  ) => {
    const time = new Date().toLocaleTimeString('es-EC', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    const id = Date.now();
    setNotice({ id, title, detail, tone, time });
    window.setTimeout(() => {
      setNotice((prev) => (prev?.id === id ? null : prev));
    }, 5000);
  };

  useEffect(() => {
    if (!selectedVideoItem) return;
    const ov = sceneVideoOverrides[selectedVideoItem.scene.id];
    setDraftVideoUrl(ov?.customVideoUrl ?? '');
    setDraftVideoName(ov?.customVideoName ?? '');
    setDraftVideoAmbient(ov?.ambientKind ?? detectAmbientKind(selectedVideoItem.scene));
    setDraftVideoScale(ov?.durationScale ?? 1);
    setDraftVideoSunbeams(ov?.showSunbeams !== false);
    setDraftVideoMist(ov?.showMist !== false);
    setDraftVideoMotes(ov?.showMotes !== false);
    setDraftVideoBirds(ov?.showBirds !== false);
    setDraftVideoShots(
      ov?.shots && ov.shots.length > 0
        ? ov.shots.map((s) => ({ ...s }))
        : buildDefaultShotDrafts(selectedVideoItem.scene)
    );
    setVideoDirty(false);
  }, [selectedVideoItem?.scene.id, sceneVideoOverrides]);

  const draftVideoOverride = useMemo<SceneVideoOverride>(
    () => ({
      customVideoUrl: draftVideoUrl.trim() || undefined,
      customVideoName: draftVideoName.trim() || undefined,
      ambientKind: draftVideoAmbient,
      durationScale: draftVideoScale,
      showSunbeams: draftVideoSunbeams,
      showMist: draftVideoMist,
      showMotes: draftVideoMotes,
      showBirds: draftVideoBirds,
      shots: draftVideoShots.map((s) => ({ label: s.label, narration: s.narration })),
      updatedAt: new Date().toISOString(),
    }),
    [
      draftVideoUrl,
      draftVideoName,
      draftVideoAmbient,
      draftVideoScale,
      draftVideoSunbeams,
      draftVideoMist,
      draftVideoMotes,
      draftVideoBirds,
      draftVideoShots,
    ]
  );

  const filteredVideoItems = useMemo(() => {
    const q = videoQuery.trim().toLowerCase();
    return allVideoSceneItems.filter((it) => {
      if (videoUnitFilter !== 'all' && it.story.unitId !== videoUnitFilter) return false;
      if (!q) return true;
      return (
        it.scene.title.toLowerCase().includes(q) ||
        it.story.title.toLowerCase().includes(q) ||
        it.scene.id.toLowerCase().includes(q)
      );
    });
  }, [allVideoSceneItems, videoUnitFilter, videoQuery]);

  const handleUploadVideoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeMb = file.size / (1024 * 1024);
    if (sizeMb > 5) {
      pushNotice(
        'Video pesado',
        `«${file.name}» pesa ${sizeMb.toFixed(1)} MB. Puede exceder el almacenamiento local; se recomienda usar una URL directa (.mp4/.webm).`,
        'warning'
      );
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      setDraftVideoUrl(dataUrl);
      setDraftVideoName(file.name);
      setVideoDirty(true);
      if (sizeMb <= 5) {
        pushNotice(
          'Video cargado',
          `Se cargó «${file.name}». Pulsa «Guardar video» para aplicarlo al lector.`,
          'info'
        );
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveCurrentVideo = () => {
    if (!selectedVideoItem || !onSaveSceneVideoOverride) return;
    onSaveSceneVideoOverride(selectedVideoItem.scene.id, draftVideoOverride);
    setVideoDirty(false);
    pushNotice(
      'Video guardado',
      `Se actualizaron los ajustes de video para «${selectedVideoItem.scene.title}».`,
      'success'
    );
  };

  const handleResetCurrentVideo = () => {
    if (!selectedVideoItem || !onResetSceneVideoOverride) return;
    onResetSceneVideoOverride(selectedVideoItem.scene.id);
    setVideoDirty(false);
    pushNotice(
      'Video restaurado',
      `«${selectedVideoItem.scene.title}» volvió a su video y narración originales.`,
      'warning'
    );
  };

  const openSceneInVideoStudio = (sceneId: string, unitId: UnitId) => {
    setVideoUnitFilter(unitId);
    setVideoQuery('');
    setSelectedVideoSceneId(sceneId);
    onChangeTab('videos');
  };

  const videoStats = useMemo(() => {
    const overriddenIds = Object.keys(sceneVideoOverrides);
    const customUploaded = overriddenIds.filter((id) =>
      Boolean(sceneVideoOverrides[id]?.customVideoUrl?.trim())
    ).length;
    const u3BuiltIn = allVideoSceneItems.filter((it) => it.isUnit3Custom).length;
    return {
      totalScenes: allVideoSceneItems.length,
      u3BuiltIn,
      narratedAnimated: allVideoSceneItems.length - u3BuiltIn,
      customUploaded,
      overriddenCount: overriddenIds.length,
    };
  }, [allVideoSceneItems, sceneVideoOverrides]);

  useEffect(() => {
    if (!selectedStory) return;
    setDraftStoryTitle(selectedStory.title);
    setDraftStorySubtitle(selectedStory.subtitle);
    setDraftStorySummary(selectedStory.summary);
    setDraftCoverImage(selectedStory.coverImage ?? '');
    setIsDirty(false);
  }, [
    selectedStory?.id,
    selectedStory?.title,
    selectedStory?.subtitle,
    selectedStory?.summary,
    selectedStory?.coverImage,
  ]);

  useEffect(() => {
    if (!selectedScene || !selectedStory) return;
    setDraftSceneTitle(selectedScene.title);
    setDraftSceneChar(selectedScene.character);
    setDraftSceneLine(selectedScene.characterLine);
    setDraftSceneNarration(selectedScene.narration);
    setDraftSceneConcepts([...selectedScene.keyConcepts]);
    setDraftSceneCaption(selectedScene.artworkCaption);
    setDraftSceneArtworkSrc(selectedScene.artworkSrc ?? '');
    const scOverride = storyOverrides[selectedStory.id]?.scenes?.[selectedScene.id];
    setDraftConceptImages({ ...(scOverride?.conceptImages ?? {}) });
    setDraftUseSvg(Boolean(scOverride?.useSvgFallback) || !selectedScene.artworkSrc);
    setIsDirty(false);
    setGalleryTarget(null);
  }, [selectedScene?.id, selectedStory?.id, storyOverrides]);

  const handleUploadImageFile = (
    e: React.ChangeEvent<HTMLInputElement>,
    target: Exclude<GalleryPickerTarget, null>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      if (target.kind === 'cover') {
        setDraftCoverImage(dataUrl);
        setIsDirty(true);
        pushNotice(
          'Portada cargada',
          `Se cargó «${file.name}». Pulsa «Guardar cambios» para publicarla.`,
          'info'
        );
      } else if (target.kind === 'scene') {
        setDraftSceneArtworkSrc(dataUrl);
        setDraftUseSvg(false);
        setIsDirty(true);
        pushNotice(
          'Imagen de escena cargada',
          `Se cargó «${file.name}». Pulsa «Guardar cambios» para aplicarla.`,
          'info'
        );
      } else if (target.kind === 'concept') {
        setDraftConceptImages((prev) => ({ ...prev, [target.index]: dataUrl }));
        setIsDirty(true);
        pushNotice(
          'Imagen de concepto cargada',
          `Concepto ${target.index + 1} actualizado con «${file.name}». Pulsa «Guardar cambios» para confirmar.`,
          'info'
        );
      } else if (target.kind === 'glossary') {
        onSaveGlossaryImage?.(target.term, dataUrl);
        pushNotice(
          'Glosario actualizado',
          `La imagen de «${target.term}» se reemplazó con «${file.name}».`,
          'success'
        );
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const applyGalleryAsset = (imgPath: string) => {
    if (!galleryTarget) return;
    const shortName = imgPath.split('/').pop() ?? imgPath;
    if (galleryTarget.kind === 'cover') {
      setDraftCoverImage(imgPath);
      setIsDirty(true);
      pushNotice('Portada cambiada', `Se eligió «${shortName}». Guarda para confirmar.`, 'info');
    } else if (galleryTarget.kind === 'scene') {
      setDraftSceneArtworkSrc(imgPath);
      setDraftUseSvg(false);
      setIsDirty(true);
      pushNotice('Lámina cambiada', `Se eligió «${shortName}». Guarda para confirmar.`, 'info');
    } else if (galleryTarget.kind === 'concept') {
      setDraftConceptImages((prev) => ({ ...prev, [galleryTarget.index]: imgPath }));
      setIsDirty(true);
      pushNotice(
        'Imagen de concepto cambiada',
        `Concepto ${galleryTarget.index + 1} ahora usa «${shortName}». Guarda para confirmar.`,
        'info'
      );
    } else if (galleryTarget.kind === 'glossary') {
      onSaveGlossaryImage?.(galleryTarget.term, imgPath);
      pushNotice(
        'Glosario actualizado',
        `«${galleryTarget.term}» ahora muestra «${shortName}».`,
        'success'
      );
    }
    setGalleryTarget(null);
  };

  const handleSaveCurrentEditor = () => {
    if (!selectedStory || !baseStory) return;
    const existing = storyOverrides[selectedStory.id] ?? {
      updatedAt: new Date().toISOString(),
      scenes: {},
    };

    if (selectedTarget === 'cover') {
      onSaveStoryOverride(selectedStory.id, {
        ...existing,
        title: draftStoryTitle,
        subtitle: draftStorySubtitle,
        summary: draftStorySummary,
        coverImage: draftCoverImage.trim() || baseStory.coverImage,
        updatedAt: new Date().toISOString(),
      });
      setIsDirty(false);
      pushNotice(
        'Cambios guardados',
        `Portada y resumen de «${draftStoryTitle}» actualizados para estudiantes.`
      );
    } else if (selectedScene) {
      const cleanedConcepts: string[] = [];
      const cleanedImages: Record<number, string> = {};
      draftSceneConcepts.forEach((txt, i) => {
        if (txt.trim().length > 0) {
          const nextIdx = cleanedConcepts.length;
          cleanedConcepts.push(txt);
          if (draftConceptImages[i]) {
            cleanedImages[nextIdx] = draftConceptImages[i];
          }
        }
      });
      const scOv: SceneOverride = {
        title: draftSceneTitle,
        character: draftSceneChar,
        characterLine: draftSceneLine,
        narration: draftSceneNarration,
        keyConcepts: cleanedConcepts,
        conceptImages: Object.keys(cleanedImages).length > 0 ? cleanedImages : undefined,
        artworkCaption: draftSceneCaption,
        artworkSrc: draftUseSvg ? '' : draftSceneArtworkSrc.trim(),
        useSvgFallback: draftUseSvg,
      };
      onSaveStoryOverride(selectedStory.id, {
        ...existing,
        scenes: {
          ...(existing.scenes ?? {}),
          [selectedScene.id]: scOv,
        },
        updatedAt: new Date().toISOString(),
      });
      setIsDirty(false);
      pushNotice(
        'Escena guardada',
        `«${draftSceneTitle}» e imágenes actualizadas y visibles en las unidades y glosarios.`
      );
    }
  };

  const filteredGalleryAssets = useMemo(() => {
    const q = galleryQuery.trim().toLowerCase();
    return ALL_IMAGE_ASSETS.filter((path) => !q || path.toLowerCase().includes(q));
  }, [galleryQuery]);

  const [editingGame, setEditingGame] = useState<CustomGame | null>(null);
  const [previewGame, setPreviewGame] = useState<CustomGame | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const startNewGame = (kind: GameKind = 'trivia') => {
    const id = `game-custom-${Date.now()}`;
    const base: CustomGame = {
      id,
      title: 'Nuevo reto de Estudios Sociales',
      description: 'Actividad interactiva personalizada para reforzar la unidad.',
      kind,
      unitId: 'u4',
      guideCharacter: 'amaru',
      createdBy: 'desarrollador',
      updatedAt: new Date().toISOString(),
      triviaItems:
        kind === 'trivia'
          ? [
              {
                id: `q-${Date.now()}`,
                question: 'Escribe aquí la pregunta para tus estudiantes',
                options: ['Opción A (correcta)', 'Opción B', 'Opción C'],
                correctIndex: 0,
                explanation: 'Explica por qué esta respuesta es correcta según el libro.',
              },
            ]
          : undefined,
      matchPairs:
        kind === 'emparejar'
          ? [
              { id: `mp-1-${Date.now()}`, left: 'Concepto o cultura 1', right: 'Descripción 1' },
              { id: `mp-2-${Date.now()}`, left: 'Concepto o cultura 2', right: 'Descripción 2' },
            ]
          : undefined,
      sequenceSteps:
        kind === 'secuencia'
          ? [
              { id: `sq-1-${Date.now()}`, label: 'Primer hecho o paso', detail: '' },
              { id: `sq-2-${Date.now()}`, label: 'Segundo hecho o paso', detail: '' },
            ]
          : undefined,
    };
    setEditingGame(base);
  };

  const handleSaveGameDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGame || !editingGame.title.trim()) return;
    onSaveGame({
      ...editingGame,
      updatedAt: new Date().toISOString(),
    });
    const savedTitle = editingGame.title;
    setEditingGame(null);
    pushNotice('Juego guardado', `«${savedTitle}» publicado en la pestaña Juegos.`, 'success');
  };

  const switchEditingGameKind = (kind: GameKind) => {
    if (!editingGame) return;
    setEditingGame({
      ...editingGame,
      kind,
      triviaItems:
        kind === 'trivia'
          ? editingGame.triviaItems ?? [
              {
                id: `q-${Date.now()}`,
                question: 'Nueva pregunta',
                options: ['Opción 1', 'Opción 2', 'Opción 3'],
                correctIndex: 0,
                explanation: 'Retroalimentación para el estudiante.',
              },
            ]
          : editingGame.triviaItems,
      matchPairs:
        kind === 'emparejar'
          ? editingGame.matchPairs ?? [
              { id: `mp-1-${Date.now()}`, left: 'Término 1', right: 'Definición 1' },
              { id: `mp-2-${Date.now()}`, left: 'Término 2', right: 'Definición 2' },
            ]
          : editingGame.matchPairs,
      sequenceSteps:
        kind === 'secuencia'
          ? editingGame.sequenceSteps ?? [
              { id: `sq-1-${Date.now()}`, label: 'Paso 1', detail: '' },
              { id: `sq-2-${Date.now()}`, label: 'Paso 2', detail: '' },
            ]
          : editingGame.sequenceSteps,
    });
  };

  const coverageByUnit = useMemo(
    () => getUnitCoverageStats(effectiveStories),
    [effectiveStories]
  );

  const conceptImageOverrides = useMemo(
    () => extractConceptImageOverrides(storyOverrides),
    [storyOverrides]
  );

  const conceptCoverageByUnit = useMemo(
    () => computeConceptCoverageByUnit(effectiveStories, conceptImageOverrides),
    [effectiveStories, conceptImageOverrides]
  );

  const glossaryCoverage = useMemo(
    () => computeGlossaryCoverage(glossaryImageOverrides),
    [glossaryImageOverrides]
  );

  const filteredGlossaryManager = useMemo(() => {
    const q = glossaryManagerQuery.trim().toLowerCase();
    return GLOSSARY.filter(
      (g) =>
        !q ||
        g.term.toLowerCase().includes(q) ||
        g.definition.toLowerCase().includes(q) ||
        g.unitRef.toLowerCase().includes(q)
    );
  }, [glossaryManagerQuery]);

  const totalConceptStats = useMemo(
    () =>
      conceptCoverageByUnit.reduce(
        (acc, u) => ({
          total: acc.total + u.totalConcepts,
          dedicated: acc.dedicated + u.dedicatedCount,
          gallery: acc.gallery + u.galleryCount,
          pending: acc.pending + u.pendingCount,
          covered: acc.covered + u.coveredCount,
        }),
        { total: 0, dedicated: 0, gallery: 0, pending: 0, covered: 0 }
      ),
    [conceptCoverageByUnit]
  );

  const totalScenes = coverageByUnit.reduce((a, u) => a + u.totalScenes, 0);
  const totalIllustrated = coverageByUnit.reduce((a, u) => a + u.illustratedScenes, 0);

  if (previewGame) {
    return (
      <GamePlayer
        game={previewGame}
        previewMode
        onClose={() => setPreviewGame(null)}
      />
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-amber-800">
            Estudio de autoría · Guion, láminas e interactivos
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 mt-1">
            Panel de desarrollador y edición de contenido
          </h2>
          <p className="text-sm text-stone-600 mt-1">
            Modifica textos, diálogos o imágenes de cualquier escena, crea nuevos juegos educativos
            y verifica la cobertura visual de las 90 escenas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
          <div className="inline-flex flex-wrap p-1 bg-[#F3F1EC] rounded-xl border border-stone-200">
            {(
              [
                { id: 'overview', label: 'Panel general' },
                { id: 'editor', label: 'Guion e imágenes' },
                { id: 'videos', label: 'Estudio de video' },
                { id: 'games', label: 'Creador de juegos' },
                { id: 'assets', label: 'Cobertura visual' },
                { id: 'atlas', label: 'Culturas y lugares' },
                { id: 'timeline-map', label: 'Línea de tiempo y mapa' },
                { id: 'images', label: 'Galería' },
                { id: 'mediateca', label: 'Mediateca' },
                { id: 'changes', label: 'Cambios' },
                { id: 'check', label: 'Diagnóstico' },
                { id: 'backup', label: 'Respaldo' },
                { id: 'docs', label: 'Documentos' },
                { id: 'structure', label: 'Estructura' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeTab(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-white text-stone-900 shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-stone-200 bg-white text-stone-700 hover:border-red-400 hover:text-red-700 transition-colors whitespace-nowrap cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Cerrar sesión</span>
            </button>
          )}
        </div>
      </div>

      {notice && (
        <div
          role="status"
          aria-live="polite"
          className={`rounded-xl px-4 py-3 text-xs flex items-center justify-between gap-3 border ${
            notice.tone === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : notice.tone === 'warning'
              ? 'bg-amber-50 border-amber-300 text-amber-950'
              : 'bg-sky-50 border-sky-200 text-sky-950'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {notice.tone === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            ) : notice.tone === 'warning' ? (
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
            ) : (
              <Bell className="w-4 h-4 text-sky-700 shrink-0" />
            )}
            <div className="min-w-0">
              <span className="font-bold">{notice.title}: </span>
              <span>{notice.detail}</span>
              <span className="font-mono text-[10px] opacity-70 ml-2 tabular-nums">
                {notice.time}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Cerrar notificación"
            className="p-1 rounded hover:bg-black/5 shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {isDirty && activeTab === 'editor' && (
        <div className="bg-amber-50/90 border border-amber-300 rounded-xl px-4 py-2.5 text-xs text-amber-950 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-semibold">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
            <span>Tienes cambios sin guardar en esta {selectedTarget === 'cover' ? 'portada' : 'escena'}.</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSaveCurrentEditor}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-700 text-white font-bold hover:bg-amber-800 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Guardar ahora</span>
            </button>
          </div>
        </div>
      )}

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-1">
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span>Historias</span>
                <LayoutDashboard className="w-4 h-4 text-amber-800" />
              </div>
              <p className="text-2xl font-bold text-stone-900 tabular-nums">
                {effectiveStories.length}
              </p>
              <p className="text-[11px] text-stone-500 tabular-nums">
                {Object.keys(storyOverrides).length} editadas
              </p>
            </div>

            <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-1">
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span>Escenas</span>
                <ImageIcon className="w-4 h-4 text-sky-700" />
              </div>
              <p className="text-2xl font-bold text-stone-900 tabular-nums">
                {totalIllustrated}/{totalScenes}
              </p>
              <p className="text-[11px] text-stone-500 tabular-nums">
                {Math.round((totalIllustrated / Math.max(1, totalScenes)) * 100)}% ilustradas
              </p>
            </div>

            <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-1">
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span>Videos</span>
                <Film className="w-4 h-4 text-amber-700" />
              </div>
              <p className="text-2xl font-bold text-stone-900 tabular-nums">
                {videoStats.totalScenes}
              </p>
              <p className="text-[11px] text-stone-500 tabular-nums">
                {videoStats.u3BuiltIn} U3 · {videoStats.overriddenCount} editados
              </p>
            </div>

            <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-1">
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span>Juegos</span>
                <Gamepad2 className="w-4 h-4 text-emerald-700" />
              </div>
              <p className="text-2xl font-bold text-stone-900 tabular-nums">
                {TOPIC_GAMES.length + games.length}
              </p>
              <p className="text-[11px] text-stone-500 tabular-nums">
                {TOPIC_GAMES.length} temáticos · {games.length} creados
              </p>
            </div>

            <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-1">
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span>Conceptos</span>
                <Sparkles className="w-4 h-4 text-indigo-700" />
              </div>
              <p className="text-2xl font-bold text-stone-900 tabular-nums">
                {totalConceptStats.covered}/{totalConceptStats.total}
              </p>
              <p className="text-[11px] text-stone-500 tabular-nums">
                {totalConceptStats.pending} pendientes
              </p>
            </div>

            <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-1">
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span>Glosario</span>
                <Layers className="w-4 h-4 text-rose-700" />
              </div>
              <p className="text-2xl font-bold text-stone-900 tabular-nums">
                {glossaryCoverage.illustratedTerms}/{glossaryCoverage.totalTerms}
              </p>
              <p className="text-[11px] text-stone-500 tabular-nums">
                {Object.keys(glossaryImageOverrides).length} personalizadas
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {coverageByUnit.map((unitStat) => {
              const unitMeta = UNITS.find((u) => u.id === unitStat.unitId);
              const unitVideoCount = allVideoSceneItems.filter(
                (it) => it.story.unitId === unitStat.unitId
              ).length;
              const unitVideoEdits = allVideoSceneItems.filter(
                (it) =>
                  it.story.unitId === unitStat.unitId &&
                  Boolean(sceneVideoOverrides[it.scene.id])
              ).length;
              const conceptUnit = conceptCoverageByUnit.find(
                (cu) => cu.unitId === unitStat.unitId
              );
              const pct = Math.round(
                (unitStat.illustratedScenes / Math.max(1, unitStat.totalScenes)) * 100
              );

              return (
                <article
                  key={unitStat.unitId}
                  className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wide text-amber-800">
                        Unidad {unitMeta?.number ?? unitStat.unitId.replace('u', '')}
                      </p>
                      <h3 className="text-base font-bold text-stone-900 mt-0.5">
                        {unitMeta?.title ?? unitStat.unitId}
                      </h3>
                    </div>
                    <span className="font-mono text-xs font-semibold text-stone-700 tabular-nums">
                      {pct}% JPG
                    </span>
                  </div>

                  <div className="w-full h-2 bg-[#F3F1EC] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-700 rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="bg-[#FAF9F6] border border-stone-200 rounded-xl px-3 py-2">
                      <span className="block text-[10px] text-stone-500">Escenas</span>
                      <span className="font-bold text-stone-900 tabular-nums">
                        {unitStat.illustratedScenes}/{unitStat.totalScenes}
                      </span>
                    </div>
                    <div className="bg-[#FAF9F6] border border-stone-200 rounded-xl px-3 py-2">
                      <span className="block text-[10px] text-stone-500">Videos</span>
                      <span className="font-bold text-stone-900 tabular-nums">
                        {unitVideoCount}
                        {unitVideoEdits > 0 ? ` (${unitVideoEdits} ed.)` : ''}
                      </span>
                    </div>
                    <div className="bg-[#FAF9F6] border border-stone-200 rounded-xl px-3 py-2">
                      <span className="block text-[10px] text-stone-500">Conceptos</span>
                      <span className="font-bold text-stone-900 tabular-nums">
                        {conceptUnit?.coveredCount ?? 0}/{conceptUnit?.totalConcepts ?? 0}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedUnit(unitStat.unitId);
                        onChangeTab('editor');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-stone-200 bg-white text-stone-800 hover:border-amber-700 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Editar guion</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setVideoUnitFilter(unitStat.unitId);
                        const firstScene = allVideoSceneItems.find(
                          (it) => it.story.unitId === unitStat.unitId
                        );
                        if (firstScene) setSelectedVideoSceneId(firstScene.scene.id);
                        onChangeTab('videos');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-stone-200 bg-white text-stone-800 hover:border-amber-700 cursor-pointer"
                    >
                      <Film className="w-3.5 h-3.5" />
                      <span>Estudio de video</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeTab('assets')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#F3F1EC] text-stone-800 hover:bg-amber-100 cursor-pointer"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>Cobertura</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-stone-900">
                  Resumen de cambios guardados localmente
                </h3>
                <p className="text-xs text-stone-600 mt-0.5">
                  Exporta un respaldo JSON o descarga el paquete de ilustraciones desde la pestaña de cobertura.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onExportStudioJson}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-stone-200 bg-white text-stone-800 hover:border-amber-700 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Exportar JSON</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeTab('games')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-stone-900 text-white hover:bg-amber-700 cursor-pointer"
                >
                  <Gamepad2 className="w-3.5 h-3.5" />
                  <span>Abrir juegos</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
              <div className="rounded-xl border border-stone-200 p-3 bg-[#FAF9F6]">
                <span className="text-stone-500 block">Historias modificadas</span>
                <span className="text-lg font-bold text-stone-900 tabular-nums">
                  {Object.keys(storyOverrides).length}
                </span>
              </div>
              <div className="rounded-xl border border-stone-200 p-3 bg-[#FAF9F6]">
                <span className="text-stone-500 block">Videos modificados</span>
                <span className="text-lg font-bold text-stone-900 tabular-nums">
                  {videoStats.overriddenCount}
                </span>
              </div>
              <div className="rounded-xl border border-stone-200 p-3 bg-[#FAF9F6]">
                <span className="text-stone-500 block">Videos propios (.mp4/.webm)</span>
                <span className="text-lg font-bold text-stone-900 tabular-nums">
                  {videoStats.customUploaded}
                </span>
              </div>
              <div className="rounded-xl border border-stone-200 p-3 bg-[#FAF9F6]">
                <span className="text-stone-500 block">Imágenes de glosario</span>
                <span className="text-lg font-bold text-stone-900 tabular-nums">
                  {Object.keys(glossaryImageOverrides).length}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'editor' && selectedStory && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 bg-white border border-stone-200 rounded-2xl p-4 space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-700 uppercase tracking-wide">
                1. Unidad
              </label>
              <div className="grid grid-cols-4 gap-1 p-1 bg-[#F3F1EC] rounded-xl border border-stone-200">
                {UNITS.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => setSelectedUnit(u.id)}
                    className={`py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                      selectedUnit === u.id
                        ? 'bg-white text-stone-900 shadow-sm'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    U{u.number}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-700 uppercase tracking-wide">
                2. Historia ({storiesInUnit.length})
              </label>
              <select
                value={selectedStory.id}
                onChange={(e) => {
                  setSelectedStoryId(e.target.value);
                  setSelectedTarget('cover');
                }}
                aria-label="Seleccionar historia"
                className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-stone-200 rounded-xl font-medium text-stone-900"
              >
                {storiesInUnit.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-700 uppercase tracking-wide">
                3. Portada o escena a editar
              </label>
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedTarget('cover')}
                  className={`w-full text-left px-3 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                    selectedTarget === 'cover'
                      ? 'bg-amber-50 border-amber-700 text-stone-900'
                      : 'bg-white border-stone-200 text-stone-700 hover:border-stone-400'
                  }`}
                >
                  Portada del relato
                </button>
                {selectedStory.scenes.map((sc, idx) => {
                  const hasImg = Boolean(sc.artworkSrc);
                  const isEdited = Boolean(storyOverrides[selectedStory.id]?.scenes?.[sc.id]);
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => setSelectedTarget(sc.id)}
                      className={`w-full text-left px-3 py-2 rounded-xl border text-xs transition-colors flex items-center justify-between gap-2 ${
                        selectedTarget === sc.id
                          ? 'bg-amber-50 border-amber-700 text-stone-900 font-semibold'
                          : 'bg-white border-stone-200 text-stone-700 hover:border-stone-400'
                      }`}
                    >
                      <span className="truncate">
                        {idx + 1}. {sc.title}
                      </span>
                      <span className="font-mono text-[10px] text-stone-500 shrink-0">
                        {isEdited ? 'Editado' : hasImg ? 'JPG' : 'SVG'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-stone-200 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onOpenStoryPreview(selectedStory)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-stone-200 bg-white text-stone-800 hover:border-amber-700"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Ver en lector</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadTextFile(
                    'guion-editado-relatos-ecuador.md',
                    buildUpdatedMarkdownScript(effectiveStories),
                    'text/markdown;charset=utf-8'
                  )
                }
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-stone-200 bg-white text-stone-800 hover:border-amber-700"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Guion (.md)</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
              <div className="px-4 py-2.5 bg-[#F3F1EC] border-b border-stone-200 flex items-center justify-between gap-2 text-xs font-semibold text-stone-700">
                <span>Vista previa en vivo</span>
                <div className="flex items-center gap-2">
                  {selectedScene && (
                    <button
                      type="button"
                      onClick={() =>
                        openSceneInVideoStudio(selectedScene.id, selectedStory.unitId)
                      }
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-stone-300 bg-white text-[11px] font-semibold text-stone-800 hover:border-amber-700 cursor-pointer"
                    >
                      <Film className="w-3 h-3 text-amber-700" />
                      <span>Editar video</span>
                    </button>
                  )}
                  <span className="font-mono text-stone-500">
                    {selectedTarget === 'cover' ? selectedStory.id : selectedScene?.id}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-0">
                <div className="md:col-span-5 relative aspect-video md:aspect-auto min-h-[190px] bg-[#FAF3E3] border-b md:border-b-0 md:border-r border-stone-200 overflow-hidden">
                  {selectedTarget === 'cover' ? (
                    draftCoverImage ? (
                      <img
                        src={draftCoverImage}
                        alt={draftStoryTitle}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <SceneArtwork
                        illustrationKey={selectedStory.coverKey}
                        alt={draftStoryTitle}
                      />
                    )
                  ) : !draftUseSvg && draftSceneArtworkSrc ? (
                    <img
                      src={draftSceneArtworkSrc}
                      alt={draftSceneCaption}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <SceneArtwork
                      illustrationKey={selectedScene?.illustrationKey ?? 'hero-atlas'}
                      alt={draftSceneCaption}
                    />
                  )}
                </div>
                <div className="md:col-span-7 p-5 space-y-2.5">
                  {selectedTarget === 'cover' ? (
                    <>
                      <div className="text-xs font-semibold text-amber-800">
                        {selectedStory.chapterTitle} · {selectedStory.pages}
                      </div>
                      <h3 className="text-lg font-bold text-stone-900">{draftStoryTitle}</h3>
                      <p className="text-xs text-stone-500">{draftStorySubtitle}</p>
                      <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                        {draftStorySummary}
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-2">
                        <CharacterAvatar characterId={draftSceneChar} size="sm" />
                        <div className="text-xs">
                          <span className="font-bold text-stone-900">
                            {CHARACTERS[draftSceneChar].name}
                          </span>
                          <span className="text-stone-500"> · {draftSceneTitle}</span>
                        </div>
                      </div>
                      <p className="text-xs italic text-stone-800 bg-[#F3F1EC] p-2.5 rounded-xl border border-stone-200">
                        «{draftSceneLine}»
                      </p>
                      <p className="text-xs text-stone-700 leading-relaxed">
                        {draftSceneNarration}
                      </p>
                      {selectedScene && (
                        <div className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono text-stone-500 tabular-nums">
                          <span>
                            Conceptos ilustrados:{' '}
                            {selectedScene.keyConcepts.filter(
                              (_, i) =>
                                Boolean(KEY_CONCEPT_PHOTOS[`${selectedScene.id}::${i}`]) ||
                                Boolean(selectedSceneConceptMatches[i])
                            ).length}
                            /{selectedScene.keyConcepts.length}
                          </span>
                          <span>·</span>
                          <span>
                            Glosario: {selectedScene.glossaryTerms.length} término
                            {selectedScene.glossaryTerms.length === 1 ? '' : 's'}
                          </span>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-base font-bold text-stone-900">
                  {selectedTarget === 'cover'
                    ? 'Editar portada y resumen del tema'
                    : 'Editar guion e ilustración de la escena'}
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetStoryOverride(
                        selectedStory.id,
                        selectedTarget === 'cover' ? undefined : selectedTarget
                      );
                      setIsDirty(false);
                      pushNotice(
                        'Original restaurado',
                        selectedTarget === 'cover'
                          ? `Se restauró la portada original de «${selectedStory.title}».`
                          : `Se restauró la escena original «${selectedScene?.title ?? selectedTarget}».`,
                        'warning'
                      );
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-stone-200 bg-white text-stone-700 hover:border-amber-700 hover:text-stone-900 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restaurar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setGalleryTarget({ kind: selectedTarget === 'cover' ? 'cover' : 'scene' })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-stone-200 bg-[#F3F1EC] text-stone-800 hover:border-amber-700 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Cambiar imagen</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveCurrentEditor}
                    className={`inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold rounded-lg text-white cursor-pointer transition-colors ${
                      isDirty
                        ? 'bg-emerald-700 hover:bg-emerald-800'
                        : 'bg-amber-700 hover:bg-amber-800'
                    }`}
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{isDirty ? 'Guardar cambios*' : 'Guardar cambios'}</span>
                  </button>
                </div>
              </div>

              {selectedTarget === 'cover' ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-stone-700">
                        Título de la historia
                      </label>
                      <input
                        type="text"
                        value={draftStoryTitle}
                        onChange={(e) => {
                          setDraftStoryTitle(e.target.value);
                          setIsDirty(true);
                        }}
                        className="w-full px-3 py-2 text-sm border border-stone-200 rounded-xl"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-stone-700">Subtítulo</label>
                      <input
                        type="text"
                        value={draftStorySubtitle}
                        onChange={(e) => {
                          setDraftStorySubtitle(e.target.value);
                          setIsDirty(true);
                        }}
                        className="w-full px-3 py-2 text-sm border border-stone-200 rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-stone-700">
                      Resumen para catálogo
                    </label>
                    <textarea
                      rows={3}
                      value={draftStorySummary}
                      onChange={(e) => {
                        setDraftStorySummary(e.target.value);
                        setIsDirty(true);
                      }}
                      className="w-full px-3 py-2 text-sm border border-stone-200 rounded-xl"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-stone-700">
                      Imagen de portada (subir archivo, cambiar de galería o URL)
                    </label>
                    <div className="flex flex-wrap gap-2">
                      <input
                        type="text"
                        value={draftCoverImage}
                        onChange={(e) => {
                          setDraftCoverImage(e.target.value);
                          setIsDirty(true);
                        }}
                        placeholder="/src/assets/images/..."
                        className="flex-1 min-w-[220px] px-3 py-2 text-xs font-mono border border-stone-200 rounded-xl"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setGalleryTarget((prev) =>
                            prev?.kind === 'cover' ? null : { kind: 'cover' }
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-stone-200 bg-[#F3F1EC] text-stone-800 hover:border-amber-700 cursor-pointer"
                      >
                        <ImageIcon className="w-3.5 h-3.5" />
                        <span>Cambiar de galería</span>
                      </button>
                      <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-amber-700 bg-amber-50 text-amber-900 hover:bg-amber-100 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Subir imagen</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleUploadImageFile(e, { kind: 'cover' })}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2 space-y-1">
                      <label className="text-xs font-semibold text-stone-700">
                        Título de la escena
                      </label>
                      <input
                        type="text"
                        value={draftSceneTitle}
                        onChange={(e) => {
                          setDraftSceneTitle(e.target.value);
                          setIsDirty(true);
                        }}
                        className="w-full px-3 py-2 text-sm border border-stone-200 rounded-xl"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-stone-700">
                        Personaje guía
                      </label>
                      <select
                        value={draftSceneChar}
                        onChange={(e) => {
                          setDraftSceneChar(e.target.value as CharacterId);
                          setIsDirty(true);
                        }}
                        className="w-full px-3 py-2 text-sm border border-stone-200 rounded-xl bg-white"
                      >
                        {(Object.keys(CHARACTERS) as CharacterId[]).map((cid) => (
                          <option key={cid} value={cid}>
                            {CHARACTERS[cid].name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-stone-700">
                      Diálogo del personaje (guion hablado)
                    </label>
                    <textarea
                      rows={2}
                      value={draftSceneLine}
                      onChange={(e) => {
                        setDraftSceneLine(e.target.value);
                        setIsDirty(true);
                      }}
                      className="w-full px-3 py-2 text-sm border border-stone-200 rounded-xl"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-stone-700">
                      Narración principal
                    </label>
                    <textarea
                      rows={4}
                      value={draftSceneNarration}
                      onChange={(e) => {
                        setDraftSceneNarration(e.target.value);
                        setIsDirty(true);
                      }}
                      className="w-full px-3 py-2 text-sm border border-stone-200 rounded-xl"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-semibold text-stone-700">
                        Conceptos clave e imágenes de referencia
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setDraftSceneConcepts((prev) => [...prev, 'Nuevo concepto clave']);
                          setIsDirty(true);
                          pushNotice(
                            'Concepto añadido',
                            'Edita el texto, sube una imagen y pulsa «Guardar cambios».',
                            'info'
                          );
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-lg bg-amber-50 border border-amber-300 text-amber-900 hover:bg-amber-100 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Añadir concepto</span>
                      </button>
                    </div>
                    <div className="space-y-2.5">
                      {draftSceneConcepts.map((kc, idx) => {
                        const kcKey = `${selectedScene?.id ?? 'scene'}::${idx}`;
                        const customSrc = draftConceptImages[idx];
                        const dedicatedSrc = customSrc || (selectedScene
                          ? KEY_CONCEPT_PHOTOS[kcKey]
                          : undefined);
                        const galMatch = dedicatedSrc
                          ? null
                          : selectedSceneConceptMatches[idx] ?? null;
                        const galSlice = galMatch
                          ? devConceptSlicesBySrc[galMatch.quadSrc]?.[galMatch.quadrant]
                          : undefined;
                        const statusLabel = customSrc
                          ? 'Personalizada'
                          : dedicatedSrc
                          ? 'Lámina propia'
                          : galMatch
                          ? 'Panel de galería'
                          : 'Pendiente';
                        const statusClass = customSrc
                          ? 'text-sky-800'
                          : dedicatedSrc
                          ? 'text-emerald-800'
                          : galMatch
                          ? 'text-amber-800'
                          : 'text-stone-500';
                        return (
                          <div
                            key={idx}
                            className={`flex flex-col sm:flex-row items-start gap-2.5 p-2.5 rounded-xl bg-[#FAF9F6] border ${
                              dedicatedSrc || galMatch
                                ? 'border-stone-200'
                                : 'border-dashed border-stone-300'
                            }`}
                          >
                            {selectedScene && (
                              <div className="w-24 aspect-[4/3] shrink-0 rounded-lg overflow-hidden border border-stone-200 bg-[#F8F2E4]">
                                <KeyConceptVisual
                                  sceneId={selectedScene.id}
                                  conceptIndex={idx}
                                  conceptText={kc || `Concepto ${idx + 1}`}
                                  customSrc={customSrc}
                                  overrideSrc={galSlice}
                                  isFromGallery={!dedicatedSrc && Boolean(galSlice)}
                                  isLoadingSlice={Boolean(galMatch && !galSlice)}
                                  className="w-full h-full object-contain"
                                />
                              </div>
                            )}
                            <div className="flex-1 w-full min-w-0 space-y-1.5">
                              <input
                                type="text"
                                value={kc}
                                onChange={(e) => {
                                  const next = [...draftSceneConcepts];
                                  next[idx] = e.target.value;
                                  setDraftSceneConcepts(next);
                                  setIsDirty(true);
                                }}
                                className="w-full px-3 py-1.5 text-xs sm:text-sm bg-white border border-stone-200 rounded-xl"
                              />
                              <div className="flex flex-wrap items-center gap-2">
                                <span className={`text-[11px] font-semibold tabular-nums ${statusClass}`}>
                                  C{idx + 1} · {statusLabel}
                                </span>
                                <label className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md border border-amber-700/70 bg-amber-50 text-amber-900 hover:bg-amber-100 cursor-pointer">
                                  <Upload className="w-3 h-3" />
                                  <span>Subir</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) =>
                                      handleUploadImageFile(e, { kind: 'concept', index: idx })
                                    }
                                    className="hidden"
                                  />
                                </label>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setGalleryTarget({ kind: 'concept', index: idx })
                                  }
                                  className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md border border-stone-200 bg-white text-stone-700 hover:border-amber-700 cursor-pointer"
                                >
                                  <Pencil className="w-3 h-3" />
                                  <span>Cambiar</span>
                                </button>
                                {customSrc && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setDraftConceptImages((prev) => {
                                        const copy = { ...prev };
                                        delete copy[idx];
                                        return copy;
                                      });
                                      setIsDirty(true);
                                      pushNotice(
                                        'Imagen restaurada',
                                        `Concepto ${idx + 1} volvió a su lámina original.`,
                                        'warning'
                                      );
                                    }}
                                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md border border-stone-200 bg-white text-stone-600 hover:text-stone-900 cursor-pointer"
                                  >
                                    <RotateCcw className="w-3 h-3" />
                                    <span>Original</span>
                                  </button>
                                )}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setDraftSceneConcepts((prev) => prev.filter((_, i) => i !== idx));
                                setDraftConceptImages((prev) => {
                                  const next: Record<number, string> = {};
                                  Object.entries(prev).forEach(([k, v]) => {
                                    const num = Number(k);
                                    if (num < idx) next[num] = v;
                                    else if (num > idx) next[num - 1] = v;
                                  });
                                  return next;
                                });
                                setIsDirty(true);
                                pushNotice(
                                  'Concepto eliminado',
                                  'Pulsa «Guardar cambios» para confirmar la eliminación.',
                                  'warning'
                                );
                              }}
                              aria-label="Eliminar concepto"
                              className="p-1.5 text-stone-400 hover:text-red-600 cursor-pointer self-end sm:self-start"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-stone-200 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="text-xs font-semibold text-stone-700">
                        Ilustración de la escena
                      </label>
                      <label className="inline-flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={draftUseSvg}
                          onChange={(e) => {
                            setDraftUseSvg(e.target.checked);
                            setIsDirty(true);
                          }}
                        />
                        <span>Usar ilustración SVG interactiva</span>
                      </label>
                    </div>

                    {!draftUseSvg && (
                      <div className="flex flex-wrap gap-2">
                        <input
                          type="text"
                          value={draftSceneArtworkSrc}
                          onChange={(e) => {
                            setDraftSceneArtworkSrc(e.target.value);
                            setIsDirty(true);
                          }}
                          placeholder="/src/assets/images/... o URL de imagen"
                          className="flex-1 min-w-[220px] px-3 py-2 text-xs font-mono border border-stone-200 rounded-xl"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setGalleryTarget((prev) =>
                              prev?.kind === 'scene' ? null : { kind: 'scene' }
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-stone-200 bg-[#F3F1EC] text-stone-800 hover:border-amber-700 cursor-pointer"
                        >
                          <ImageIcon className="w-3.5 h-3.5" />
                          <span>Galería ({ALL_IMAGE_ASSETS.length})</span>
                        </button>
                        <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-amber-700 bg-amber-50 text-amber-900 hover:bg-amber-100 cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Subir imagen</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleUploadImageFile(e, { kind: 'scene' })}
                            className="hidden"
                          />
                        </label>
                      </div>
                    )}

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-stone-700">
                        Pie de lámina (descripción)
                      </label>
                      <input
                        type="text"
                        value={draftSceneCaption}
                        onChange={(e) => {
                          setDraftSceneCaption(e.target.value);
                          setIsDirty(true);
                        }}
                        className="w-full px-3 py-2 text-xs sm:text-sm border border-stone-200 rounded-xl"
                      />
                    </div>
                  </div>
                </div>
              )}

              {galleryTarget && galleryTarget.kind !== 'glossary' && (
                <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-amber-500/60 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-stone-900">
                      Elige imagen para{' '}
                      {galleryTarget.kind === 'cover'
                        ? 'la portada'
                        : galleryTarget.kind === 'scene'
                        ? 'la escena'
                        : `el concepto ${galleryTarget.index + 1}`}{' '}
                      ({filteredGalleryAssets.length})
                    </span>
                    <div className="flex items-center gap-2">
                      <input
                        type="search"
                        value={galleryQuery}
                        onChange={(e) => setGalleryQuery(e.target.value)}
                        placeholder="Filtrar (ej. kc_, u4, galapagos)..."
                        className="px-3 py-1.5 text-xs bg-white border border-stone-200 rounded-lg w-56"
                      />
                      <button
                        type="button"
                        onClick={() => setGalleryTarget(null)}
                        aria-label="Cerrar selector"
                        className="p-1.5 rounded-lg border border-stone-200 bg-white text-stone-600 hover:text-stone-900 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-h-64 overflow-y-auto pr-1">
                    {filteredGalleryAssets.map((imgPath) => {
                      const shortName = imgPath.split('/').pop() ?? imgPath;
                      return (
                        <button
                          key={imgPath}
                          type="button"
                          onClick={() => applyGalleryAsset(imgPath)}
                          className="text-left bg-white border border-stone-200 rounded-xl overflow-hidden hover:border-amber-700 transition-colors cursor-pointer"
                        >
                          <div className="aspect-video bg-[#FAF3E3] overflow-hidden">
                            <img
                              src={imgPath}
                              alt={shortName}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="p-1.5 text-[10px] font-mono text-stone-600 truncate">
                            {shortName}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'videos' && selectedVideoItem && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-1">
              <span className="text-xs text-stone-500">Total de escenas con video</span>
              <p className="text-2xl font-bold text-stone-900 tabular-nums">
                {videoStats.totalScenes}
              </p>
              <p className="text-[11px] text-stone-500">Unidades 3 a 6</p>
            </div>
            <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-1">
              <span className="text-xs text-stone-500">Animación por sprites (U3)</span>
              <p className="text-2xl font-bold text-stone-900 tabular-nums">
                {videoStats.u3BuiltIn}
              </p>
              <p className="text-[11px] text-stone-500">Reemplazables por MP4/WebM</p>
            </div>
            <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-1">
              <span className="text-xs text-stone-500">Videos narrados (U4–U6)</span>
              <p className="text-2xl font-bold text-stone-900 tabular-nums">
                {videoStats.narratedAnimated}
              </p>
              <p className="text-[11px] text-stone-500">Planos, voz y ambiente editables</p>
            </div>
            <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-1">
              <span className="text-xs text-stone-500">Escenas personalizadas</span>
              <p className="text-2xl font-bold text-amber-800 tabular-nums">
                {videoStats.overriddenCount}
              </p>
              <p className="text-[11px] text-stone-500 tabular-nums">
                {videoStats.customUploaded} con video propio
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 bg-white border border-stone-200 rounded-2xl p-4 space-y-3">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-700 uppercase tracking-wide">
                  Filtrar unidad
                </label>
                <div className="grid grid-cols-5 gap-1 p-1 bg-[#F3F1EC] rounded-xl border border-stone-200">
                  <button
                    type="button"
                    onClick={() => setVideoUnitFilter('all')}
                    className={`py-1.5 text-[11px] font-semibold rounded-lg cursor-pointer ${
                      videoUnitFilter === 'all'
                        ? 'bg-white text-stone-900 shadow-sm'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    Todas
                  </button>
                  {UNITS.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => setVideoUnitFilter(u.id)}
                      className={`py-1.5 text-[11px] font-semibold rounded-lg cursor-pointer ${
                        videoUnitFilter === u.id
                          ? 'bg-white text-stone-900 shadow-sm'
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      U{u.number}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={videoQuery}
                  onChange={(e) => setVideoQuery(e.target.value)}
                  placeholder="Buscar escena o historia..."
                  className="w-full pl-8 pr-3 py-2 text-xs bg-[#FAF9F6] border border-stone-200 rounded-xl"
                />
              </div>

              <div className="max-h-[560px] overflow-y-auto space-y-1.5 pr-1">
                {filteredVideoItems.map((it) => {
                  const ov = sceneVideoOverrides[it.scene.id];
                  const hasCustomUrl = Boolean(ov?.customVideoUrl?.trim());
                  const active = it.scene.id === selectedVideoItem.scene.id;
                  const statusLabel = hasCustomUrl
                    ? 'Subido'
                    : ov
                    ? 'Editado'
                    : it.isUnit3Custom
                    ? 'U3'
                    : 'Anim.';

                  return (
                    <button
                      key={it.scene.id}
                      type="button"
                      onClick={() => setSelectedVideoSceneId(it.scene.id)}
                      className={`w-full text-left px-3 py-2 rounded-xl border text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                        active
                          ? 'bg-amber-50 border-amber-700 text-stone-900 font-semibold'
                          : 'bg-white border-stone-200 text-stone-700 hover:border-stone-400'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate">
                          {it.sceneNumber}. {it.scene.title}
                        </p>
                        <p className="text-[10px] text-stone-500 truncate">
                          U{it.story.unitId.replace('u', '')} · {it.story.title}
                        </p>
                      </div>
                      <span
                        className={`font-mono text-[10px] shrink-0 px-1.5 py-0.5 rounded ${
                          hasCustomUrl
                            ? 'bg-emerald-100 text-emerald-800'
                            : ov
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-stone-100 text-stone-600'
                        }`}
                      >
                        {statusLabel}
                      </span>
                    </button>
                  );
                })}
                {filteredVideoItems.length === 0 && (
                  <p className="text-xs text-stone-500 text-center py-6">
                    Sin escenas para ese filtro.
                  </p>
                )}
              </div>
            </div>

            <div className="lg:col-span-8 space-y-5">
              <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
                <div className="px-4 py-2.5 bg-[#F3F1EC] border-b border-stone-200 flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-stone-900 truncate">
                      {selectedVideoItem.story.title} · Escena {selectedVideoItem.sceneNumber}
                    </p>
                    <p className="text-[11px] text-stone-600 truncate">
                      {selectedVideoItem.scene.title}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenStoryPreview(selectedVideoItem.story)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold rounded-lg border border-stone-300 bg-white text-stone-800 hover:border-amber-700 cursor-pointer"
                    >
                      <Play className="w-3 h-3" />
                      <span>Abrir historia</span>
                    </button>
                    {sceneVideoOverrides[selectedVideoItem.scene.id] && (
                      <button
                        type="button"
                        onClick={handleResetCurrentVideo}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold rounded-lg border border-stone-300 bg-white text-stone-700 hover:border-red-500 hover:text-red-700 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Restaurar</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleSaveCurrentVideo}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold rounded-lg cursor-pointer ${
                        videoDirty
                          ? 'bg-amber-700 text-white hover:bg-amber-800'
                          : 'bg-stone-900 text-white hover:bg-amber-700'
                      }`}
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{videoDirty ? 'Guardar cambios*' : 'Guardar video'}</span>
                    </button>
                  </div>
                </div>

                {selectedVideoItem.scene.artworkSrc || draftVideoUrl.trim() ? (
                  <StorySceneVideoPlayer
                    scene={selectedVideoItem.scene}
                    storyTitle={selectedVideoItem.story.title}
                    imageSrc={selectedVideoItem.scene.artworkSrc ?? ''}
                    caption={selectedVideoItem.scene.artworkCaption}
                    videoOverride={draftVideoOverride}
                  />
                ) : (
                  <div className="aspect-video bg-[#FAF3E3] flex items-center justify-center text-xs text-stone-500">
                    Esta escena no tiene ilustración JPG; puedes subir un video .mp4/.webm propio abajo.
                  </div>
                )}
              </div>

              <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-200">
                  <div className="flex items-center gap-2">
                    <Upload className="w-4 h-4 text-amber-800" />
                    <h3 className="text-sm font-bold text-stone-900">
                      Reemplazar con video propio (.mp4 / .webm)
                    </h3>
                  </div>
                  {selectedVideoItem.isUnit3Custom && !draftVideoUrl.trim() && (
                    <span className="text-[11px] font-medium text-amber-800">
                      Usa animación propia de Unidad 3 (subir archivo o URL la reemplaza)
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                  <div className="md:col-span-5 space-y-1">
                    <label className="text-xs font-semibold text-stone-700">
                      Subir archivo de video
                    </label>
                    <label className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold rounded-xl border border-dashed border-amber-600 bg-amber-50/70 text-amber-900 hover:bg-amber-100 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Elegir .mp4 / .webm</span>
                      <input
                        type="file"
                        accept="video/mp4,video/webm,video/*"
                        onChange={handleUploadVideoFile}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <div className="md:col-span-5 space-y-1">
                    <label className="text-xs font-semibold text-stone-700">
                      O pegar URL directa del video
                    </label>
                    <input
                      type="text"
                      value={draftVideoUrl.startsWith('data:') ? '' : draftVideoUrl}
                      onChange={(e) => {
                        setDraftVideoUrl(e.target.value);
                        if (!draftVideoName) setDraftVideoName('Video externo');
                        setVideoDirty(true);
                      }}
                      placeholder={
                        draftVideoUrl.startsWith('data:')
                          ? `Archivo local cargado: ${draftVideoName || 'video'}`
                          : 'https://.../escena.mp4'
                      }
                      className="w-full px-3 py-2 text-xs border border-stone-200 rounded-xl bg-white"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <button
                      type="button"
                      disabled={!draftVideoUrl}
                      onClick={() => {
                        setDraftVideoUrl('');
                        setDraftVideoName('');
                        setVideoDirty(true);
                      }}
                      className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-stone-200 bg-white text-stone-700 hover:border-red-500 disabled:opacity-40 cursor-pointer"
                    >
                      Quitar
                    </button>
                  </div>
                </div>

                {draftVideoUrl.trim() && (
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-stone-700">
                      Etiqueta visible en el reproductor
                    </label>
                    <input
                      type="text"
                      value={draftVideoName}
                      onChange={(e) => {
                        setDraftVideoName(e.target.value);
                        setVideoDirty(true);
                      }}
                      placeholder="Ej. Documental corto · Costa ecuatoriana"
                      className="w-full px-3 py-2 text-xs border border-stone-200 rounded-xl bg-white"
                    />
                  </div>
                )}
              </div>

              <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-5">
                <div className="flex items-center gap-2 pb-3 border-b border-stone-200">
                  <Sliders className="w-4 h-4 text-amber-800" />
                  <h3 className="text-sm font-bold text-stone-900">
                    Ajustes del video narrado animado
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-stone-700">
                      Ambiente visual y sonoro
                    </label>
                    <select
                      value={draftVideoAmbient}
                      onChange={(e) => {
                        setDraftVideoAmbient(e.target.value as VideoAmbientKind);
                        setVideoDirty(true);
                      }}
                      className="w-full px-3 py-2 text-xs border border-stone-200 rounded-xl bg-white"
                    >
                      <option value="highlands">Sierra / Andes (brisa suave)</option>
                      <option value="jungle">Amazonía / Selva (bosque húmedo)</option>
                      <option value="ocean">Costa / Galápagos (mar y olas)</option>
                      <option value="volcano">Volcanes / Riesgos (brasas y magma)</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-stone-700">
                      Ritmo / duración de planos
                    </label>
                    <select
                      value={String(draftVideoScale)}
                      onChange={(e) => {
                        setDraftVideoScale(Number(e.target.value));
                        setVideoDirty(true);
                      }}
                      className="w-full px-3 py-2 text-xs border border-stone-200 rounded-xl bg-white"
                    >
                      <option value="0.75">Rápido (0.75×)</option>
                      <option value="1">Normal (1.0×)</option>
                      <option value="1.25">Pausado (1.25×)</option>
                      <option value="1.5">Lento lectura (1.5×)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    {
                      label: 'Rayos de sol',
                      checked: draftVideoSunbeams,
                      toggle: (v: boolean) => setDraftVideoSunbeams(v),
                    },
                    {
                      label: 'Neblina',
                      checked: draftVideoMist,
                      toggle: (v: boolean) => setDraftVideoMist(v),
                    },
                    {
                      label: 'Partículas',
                      checked: draftVideoMotes,
                      toggle: (v: boolean) => setDraftVideoMotes(v),
                    },
                    {
                      label: 'Aves lejanas',
                      checked: draftVideoBirds,
                      toggle: (v: boolean) => setDraftVideoBirds(v),
                    },
                  ].map((fx) => (
                    <label
                      key={fx.label}
                      className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                        fx.checked
                          ? 'bg-amber-50 border-amber-700 text-stone-900'
                          : 'bg-[#FAF9F6] border-stone-200 text-stone-500'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={fx.checked}
                        onChange={(e) => {
                          fx.toggle(e.target.checked);
                          setVideoDirty(true);
                        }}
                        className="accent-amber-700"
                      />
                      <span>{fx.label}</span>
                    </label>
                  ))}
                </div>

                <div className="space-y-3 pt-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-xs font-bold text-stone-800 uppercase tracking-wide">
                      Planos, subtítulos y voz narrada ({draftVideoShots.length})
                    </h4>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setDraftVideoShots(buildDefaultShotDrafts(selectedVideoItem.scene));
                          setVideoDirty(true);
                        }}
                        className="text-[11px] font-semibold text-stone-600 hover:text-stone-900 cursor-pointer"
                      >
                        Restaurar planos base
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDraftVideoShots((prev) => [
                            ...prev,
                            {
                              label: `Plano ${prev.length + 1} · Extra`,
                              narration: 'Escribe aquí la narración del plano.',
                            },
                          ]);
                          setVideoDirty(true);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F3F1EC] text-[11px] font-semibold text-stone-800 hover:bg-amber-100 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Añadir plano</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {draftVideoShots.map((shot, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-stone-200 bg-[#FAF9F6] p-3 space-y-2"
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={shot.label}
                            onChange={(e) => {
                              const next = [...draftVideoShots];
                              next[idx] = { ...shot, label: e.target.value };
                              setDraftVideoShots(next);
                              setVideoDirty(true);
                            }}
                            placeholder={`Plano ${idx + 1}`}
                            className="flex-1 px-2.5 py-1.5 text-xs font-semibold bg-white border border-stone-200 rounded-lg"
                          />
                          {draftVideoShots.length > 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                setDraftVideoShots((prev) => prev.filter((_, i) => i !== idx));
                                setVideoDirty(true);
                              }}
                              aria-label="Eliminar plano"
                              className="p-1.5 text-stone-400 hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        <textarea
                          rows={2}
                          value={shot.narration}
                          onChange={(e) => {
                            const next = [...draftVideoShots];
                            next[idx] = { ...shot, narration: e.target.value };
                            setDraftVideoShots(next);
                            setVideoDirty(true);
                          }}
                          className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-200 rounded-lg resize-y"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'games' && (
        <div className="space-y-6">
          {!editingGame ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div className="bg-white border border-stone-200 rounded-xl px-4 py-3">
                  <span className="text-[11px] text-stone-500 block">Integrados (U3–U6)</span>
                  <span className="text-xl font-bold text-stone-900 tabular-nums">
                    {TOPIC_GAMES.length}
                  </span>
                </div>
                <div className="bg-white border border-stone-200 rounded-xl px-4 py-3">
                  <span className="text-[11px] text-stone-500 block">Personalizados</span>
                  <span className="text-xl font-bold text-amber-800 tabular-nums">
                    {games.length}
                  </span>
                </div>
                <div className="bg-white border border-stone-200 rounded-xl px-4 py-3">
                  <span className="text-[11px] text-stone-500 block">Trivias</span>
                  <span className="text-xl font-bold text-stone-900 tabular-nums">
                    {games.filter((g) => g.kind === 'trivia').length}
                  </span>
                </div>
                <div className="bg-white border border-stone-200 rounded-xl px-4 py-3">
                  <span className="text-[11px] text-stone-500 block">Emparejar</span>
                  <span className="text-xl font-bold text-stone-900 tabular-nums">
                    {games.filter((g) => g.kind === 'emparejar').length}
                  </span>
                </div>
                <div className="bg-white border border-stone-200 rounded-xl px-4 py-3 col-span-2 sm:col-span-1">
                  <span className="text-[11px] text-stone-500 block">Secuencias</span>
                  <span className="text-xl font-bold text-stone-900 tabular-nums">
                    {games.filter((g) => g.kind === 'secuencia').length}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-stone-200 rounded-2xl p-5">
                <div>
                  <h3 className="text-lg font-bold text-stone-900">
                    Biblioteca y creador de juegos educativos
                  </h3>
                  <p className="text-xs text-stone-600 mt-0.5">
                    Crea nuevas trivias, retos de relacionar parejas o secuencias cronológicas para
                    cualquier unidad.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => startNewGame('trivia')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-stone-900 text-white hover:bg-amber-700"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Nueva trivia</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => startNewGame('emparejar')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-stone-200 bg-white text-stone-800 hover:border-amber-700"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Nuevo emparejar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => startNewGame('secuencia')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-stone-200 bg-white text-stone-800 hover:border-amber-700"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Nueva secuencia</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {games.map((g) => (
                  <article
                    key={g.id}
                    className="bg-white border border-stone-200 rounded-2xl p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-stone-500">
                        <span className="font-semibold text-amber-800">
                          {g.kind === 'trivia'
                            ? 'Trivia'
                            : g.kind === 'emparejar'
                            ? 'Relacionar pares'
                            : 'Secuencia'}
                        </span>
                        <span className="font-mono">
                          {g.unitId === 'all' ? 'General' : `U${g.unitId.replace('u', '')}`}
                        </span>
                      </div>
                      <h4 className="text-base font-bold text-stone-900">{g.title}</h4>
                      <p className="text-xs text-stone-600 line-clamp-2">{g.description}</p>
                    </div>

                    <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewGame(g)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-[#F3F1EC] text-stone-800 hover:bg-amber-100"
                        >
                          <Play className="w-3 h-3" />
                          <span>Probar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingGame(JSON.parse(JSON.stringify(g)))}
                          className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-stone-200 text-stone-700 hover:border-amber-700"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const copyTitle = `${g.title} (copia)`;
                            onSaveGame({
                              ...JSON.parse(JSON.stringify(g)),
                              id: `game-copy-${Date.now()}`,
                              title: copyTitle,
                              createdBy: 'desarrollador',
                              updatedAt: new Date().toISOString(),
                            });
                            pushNotice('Juego duplicado', `Se creó «${copyTitle}».`, 'success');
                          }}
                          aria-label="Duplicar juego"
                          className="p-1.5 rounded-lg border border-stone-200 text-stone-600 hover:text-stone-900 cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {confirmDeleteId === g.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteGame(g.id);
                              setConfirmDeleteId(null);
                              pushNotice('Juego eliminado', `Se eliminó «${g.title}».`, 'warning');
                            }}
                            className="px-2 py-1 text-[11px] font-semibold rounded bg-red-600 text-white cursor-pointer"
                          >
                            Confirmar
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 text-[11px] text-stone-600"
                          >
                            Cancelar
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(g.id)}
                          aria-label="Eliminar juego"
                          className="p-1.5 text-stone-400 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </>
          ) : (
            <form
              onSubmit={handleSaveGameDraft}
              className="bg-white border border-stone-200 rounded-2xl p-6 space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-200">
                <div className="flex items-center gap-2.5">
                  <Gamepad2 className="w-5 h-5 text-amber-800" />
                  <h3 className="text-lg font-bold text-stone-900">Configuración del juego</h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewGame(editingGame)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-stone-200 bg-[#F3F1EC] text-stone-800 hover:border-amber-700"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Probar ahora</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingGame(null)}
                    className="px-3 py-2 text-xs font-semibold rounded-xl border border-stone-200 text-stone-600"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-amber-700 text-white hover:bg-amber-800"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Guardar juego</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-semibold text-stone-700">Título del juego</label>
                  <input
                    type="text"
                    required
                    value={editingGame.title}
                    onChange={(e) => setEditingGame({ ...editingGame, title: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-xl"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-stone-700">Mecánica</label>
                  <select
                    value={editingGame.kind}
                    onChange={(e) => switchEditingGameKind(e.target.value as GameKind)}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-xl bg-white"
                  >
                    <option value="trivia">Trivia (opción múltiple)</option>
                    <option value="emparejar">Relacionar pares</option>
                    <option value="secuencia">Secuencia cronológica</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-stone-700">Unidad</label>
                  <select
                    value={editingGame.unitId}
                    onChange={(e) =>
                      setEditingGame({
                        ...editingGame,
                        unitId: e.target.value as UnitId | 'all',
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-xl bg-white"
                  >
                    <option value="all">Todas las unidades</option>
                    {UNITS.map((u) => (
                      <option key={u.id} value={u.id}>
                        Unidad {u.number}: {u.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-semibold text-stone-700">
                    Instrucciones / descripción
                  </label>
                  <input
                    type="text"
                    value={editingGame.description}
                    onChange={(e) =>
                      setEditingGame({ ...editingGame, description: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-xl"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-stone-700">Personaje guía</label>
                  <select
                    value={editingGame.guideCharacter}
                    onChange={(e) =>
                      setEditingGame({
                        ...editingGame,
                        guideCharacter: e.target.value as CharacterId,
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-xl bg-white"
                  >
                    {(Object.keys(CHARACTERS) as CharacterId[]).map((cid) => (
                      <option key={cid} value={cid}>
                        {CHARACTERS[cid].name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {editingGame.kind === 'trivia' && (
                <div className="space-y-4 pt-2 border-t border-stone-200">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-stone-900">Preguntas de trivia</h4>
                    <button
                      type="button"
                      onClick={() => {
                        const next: TriviaItem = {
                          id: `q-${Date.now()}`,
                          question: 'Nueva pregunta',
                          options: ['Opción A', 'Opción B', 'Opción C'],
                          correctIndex: 0,
                          explanation: 'Explicación breve.',
                        };
                        setEditingGame({
                          ...editingGame,
                          triviaItems: [...(editingGame.triviaItems ?? []), next],
                        });
                      }}
                      className="text-xs font-semibold text-amber-800 hover:underline"
                    >
                      + Agregar pregunta
                    </button>
                  </div>

                  {(editingGame.triviaItems ?? []).map((item, qIdx) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-xl bg-[#FAF9F6] border border-stone-200 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-stone-700 font-mono">
                          Pregunta #{qIdx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setEditingGame({
                              ...editingGame,
                              triviaItems: (editingGame.triviaItems ?? []).filter(
                                (_, i) => i !== qIdx
                              ),
                            })
                          }
                          className="text-xs text-red-600 hover:underline"
                        >
                          Quitar
                        </button>
                      </div>

                      <input
                        type="text"
                        value={item.question}
                        onChange={(e) => {
                          const list = [...(editingGame.triviaItems ?? [])];
                          list[qIdx] = { ...item, question: e.target.value };
                          setEditingGame({ ...editingGame, triviaItems: list });
                        }}
                        placeholder="Enunciado de la pregunta"
                        className="w-full px-3 py-2 text-sm bg-white border border-stone-200 rounded-xl"
                      />

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {item.options.map((opt, oIdx) => (
                          <div key={oIdx} className="flex items-center gap-1.5">
                            <input
                              type="radio"
                              name={`correct-${item.id}`}
                              checked={item.correctIndex === oIdx}
                              onChange={() => {
                                const list = [...(editingGame.triviaItems ?? [])];
                                list[qIdx] = { ...item, correctIndex: oIdx };
                                setEditingGame({ ...editingGame, triviaItems: list });
                              }}
                              title="Marcar como respuesta correcta"
                            />
                            <input
                              type="text"
                              value={opt}
                              onChange={(e) => {
                                const list = [...(editingGame.triviaItems ?? [])];
                                const opts = [...item.options];
                                opts[oIdx] = e.target.value;
                                list[qIdx] = { ...item, options: opts };
                                setEditingGame({ ...editingGame, triviaItems: list });
                              }}
                              className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-stone-200 rounded-lg"
                            />
                          </div>
                        ))}
                      </div>

                      <input
                        type="text"
                        value={item.explanation}
                        onChange={(e) => {
                          const list = [...(editingGame.triviaItems ?? [])];
                          list[qIdx] = { ...item, explanation: e.target.value };
                          setEditingGame({ ...editingGame, triviaItems: list });
                        }}
                        placeholder="Retroalimentación al responder"
                        className="w-full px-3 py-1.5 text-xs bg-white border border-stone-200 rounded-lg"
                      />
                    </div>
                  ))}
                </div>
              )}

              {editingGame.kind === 'emparejar' && (
                <div className="space-y-3 pt-2 border-t border-stone-200">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-stone-900">Pares a relacionar</h4>
                    <button
                      type="button"
                      onClick={() => {
                        const next: MatchPairItem = {
                          id: `mp-${Date.now()}`,
                          left: 'Concepto',
                          right: 'Definición o ejemplo',
                        };
                        setEditingGame({
                          ...editingGame,
                          matchPairs: [...(editingGame.matchPairs ?? []), next],
                        });
                      }}
                      className="text-xs font-semibold text-amber-800 hover:underline"
                    >
                      + Agregar pareja
                    </button>
                  </div>
                  {(editingGame.matchPairs ?? []).map((pair, idx) => (
                    <div
                      key={pair.id}
                      className="grid grid-cols-1 sm:grid-cols-11 gap-2 items-center bg-[#FAF9F6] p-3 rounded-xl border border-stone-200"
                    >
                      <input
                        type="text"
                        value={pair.left}
                        onChange={(e) => {
                          const list = [...(editingGame.matchPairs ?? [])];
                          list[idx] = { ...pair, left: e.target.value };
                          setEditingGame({ ...editingGame, matchPairs: list });
                        }}
                        placeholder="Concepto"
                        className="sm:col-span-5 px-3 py-1.5 text-xs sm:text-sm bg-white border border-stone-200 rounded-lg"
                      />
                      <input
                        type="text"
                        value={pair.right}
                        onChange={(e) => {
                          const list = [...(editingGame.matchPairs ?? [])];
                          list[idx] = { ...pair, right: e.target.value };
                          setEditingGame({ ...editingGame, matchPairs: list });
                        }}
                        placeholder="Pareja correcta"
                        className="sm:col-span-5 px-3 py-1.5 text-xs sm:text-sm bg-white border border-stone-200 rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditingGame({
                            ...editingGame,
                            matchPairs: (editingGame.matchPairs ?? []).filter((_, i) => i !== idx),
                          })
                        }
                        className="sm:col-span-1 text-xs text-red-600 hover:underline justify-self-end"
                      >
                        Quitar
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {editingGame.kind === 'secuencia' && (
                <div className="space-y-3 pt-2 border-t border-stone-200">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-stone-900">
                      Pasos en orden correcto (del 1 al último)
                    </h4>
                    <button
                      type="button"
                      onClick={() => {
                        const next: SequenceStepItem = {
                          id: `sq-${Date.now()}`,
                          label: 'Nuevo paso o evento',
                          detail: '',
                        };
                        setEditingGame({
                          ...editingGame,
                          sequenceSteps: [...(editingGame.sequenceSteps ?? []), next],
                        });
                      }}
                      className="text-xs font-semibold text-amber-800 hover:underline"
                    >
                      + Agregar paso
                    </button>
                  </div>
                  {(editingGame.sequenceSteps ?? []).map((step, idx) => (
                    <div
                      key={step.id}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-[#FAF9F6] p-3 rounded-xl border border-stone-200"
                    >
                      <span className="sm:col-span-1 font-mono text-xs font-bold text-stone-600">
                        #{idx + 1}
                      </span>
                      <input
                        type="text"
                        value={step.label}
                        onChange={(e) => {
                          const list = [...(editingGame.sequenceSteps ?? [])];
                          list[idx] = { ...step, label: e.target.value };
                          setEditingGame({ ...editingGame, sequenceSteps: list });
                        }}
                        placeholder="Título del paso o hito"
                        className="sm:col-span-5 px-3 py-1.5 text-xs sm:text-sm bg-white border border-stone-200 rounded-lg"
                      />
                      <input
                        type="text"
                        value={step.detail ?? ''}
                        onChange={(e) => {
                          const list = [...(editingGame.sequenceSteps ?? [])];
                          list[idx] = { ...step, detail: e.target.value };
                          setEditingGame({ ...editingGame, sequenceSteps: list });
                        }}
                        placeholder="Detalle opcional"
                        className="sm:col-span-5 px-3 py-1.5 text-xs bg-white border border-stone-200 rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditingGame({
                            ...editingGame,
                            sequenceSteps: (editingGame.sequenceSteps ?? []).filter(
                              (_, i) => i !== idx
                            ),
                          })
                        }
                        className="sm:col-span-1 text-xs text-red-600 hover:underline justify-self-end"
                      >
                        Quitar
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </form>
          )}
        </div>
      )}

      {activeTab === 'assets' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-1">
              <div className="text-xs text-stone-500">Escenas con lámina .jpg</div>
              <div className="text-3xl font-bold font-mono text-stone-900 tabular-nums">
                {totalIllustrated} / {totalScenes}
              </div>
              <div className="text-xs text-stone-500">
                {totalScenes - totalIllustrated} usan ilustración SVG interactiva
              </div>
            </div>
            <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-1">
              <div className="text-xs text-stone-500">Conceptos clave ilustrados</div>
              <div className="text-3xl font-bold font-mono text-stone-900 tabular-nums">
                {totalConceptStats.covered} / {totalConceptStats.total}
              </div>
              <div className="text-xs text-stone-500 tabular-nums">
                {totalConceptStats.dedicated} propias · {totalConceptStats.gallery} galería · {totalConceptStats.pending} pend.
              </div>
            </div>
            <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-1">
              <div className="text-xs text-stone-500">Total de archivos .jpg incluidos</div>
              <div className="text-3xl font-bold font-mono text-stone-900 tabular-nums">
                {ALL_IMAGE_ASSETS.length}
              </div>
              <div className="text-xs text-stone-500 tabular-nums">
                Incluye {totalConceptStats.dedicated} conceptos, 5 murales y {glossaryCoverage.illustratedTerms}/{glossaryCoverage.totalTerms} glosario
              </div>
            </div>
            <div className="bg-white border border-stone-200 rounded-2xl p-5 flex flex-col justify-between gap-3">
              <div className="text-xs text-stone-600">
                Descarga todas las imágenes .jpg o respalda tus guiones y juegos en JSON.
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onDownloadZip}
                  disabled={zipProgress !== null}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-stone-900 text-white hover:bg-amber-700 disabled:opacity-60"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>
                    {zipProgress
                      ? `${zipProgress.done}/${zipProgress.total}`
                      : 'Imágenes (.zip)'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onExportStudioJson}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-stone-200 bg-white text-stone-800 hover:border-amber-700"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>Respaldo (.json)</span>
                </button>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-stone-200 bg-white text-stone-800 hover:border-amber-700 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Importar</span>
                  <input
                    type="file"
                    accept="application/json"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === 'string') {
                          const res = onImportStudioJson(reader.result);
                          setImportStatus(res.message);
                          pushNotice(
                            res.ok ? 'Respaldo importado' : 'Error al importar',
                            res.message,
                            res.ok ? 'success' : 'warning'
                          );
                        }
                      };
                      reader.readAsText(file);
                      e.target.value = '';
                    }}
                    className="hidden"
                  />
                </label>
              </div>
              {importStatus && <p className="text-[11px] font-medium text-amber-800">{importStatus}</p>}
            </div>
          </div>

          <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-5">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-amber-800" />
              <h3 className="text-base font-bold text-stone-900">
                Cobertura de ilustraciones por unidad
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {coverageByUnit.map((cov) => {
                const pct = Math.round((cov.illustratedScenes / Math.max(1, cov.totalScenes)) * 100);
                return (
                  <div
                    key={cov.unitId}
                    className="p-4 rounded-xl bg-[#FAF9F6] border border-stone-200 space-y-2.5"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-stone-900">
                      <span>Unidad {cov.unitId.replace('u', '')}</span>
                      <span className="font-mono tabular-nums">
                        {cov.illustratedScenes}/{cov.totalScenes} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-stone-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-700 rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    {cov.missingScenes.length > 0 ? (
                      <div className="space-y-1 pt-1">
                        <div className="text-[11px] font-semibold text-stone-600">
                          Pendientes de lámina .jpg ({cov.missingScenes.length} con SVG):
                        </div>
                        <div className="max-h-28 overflow-y-auto space-y-1 pr-1">
                          {cov.missingScenes.map((ms) => (
                            <div
                              key={ms.sceneId}
                              className="flex items-center justify-between gap-2 text-[11px] text-stone-600"
                            >
                              <span className="truncate font-mono">
                                {ms.sceneId} · {ms.sceneTitle}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedUnit(cov.unitId);
                                  setSelectedStoryId(ms.storyId);
                                  setSelectedTarget(ms.sceneId);
                                  onChangeTab('editor');
                                }}
                                className="text-amber-800 font-semibold hover:underline shrink-0"
                              >
                                Asignar
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="text-xs font-medium text-emerald-800">
                        100% de escenas ilustradas con láminas .jpg
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-amber-800" />
                <h3 className="text-base font-bold text-stone-900">
                  Cobertura de Conceptos clave por unidad
                </h3>
              </div>
              <span className="font-mono text-xs text-stone-600 tabular-nums">
                Glosario ilustrado: {glossaryCoverage.illustratedTerms}/{glossaryCoverage.totalTerms} términos
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {conceptCoverageByUnit.map((cov) => {
                const pct = Math.round(
                  (cov.coveredCount / Math.max(1, cov.totalConcepts)) * 100
                );
                return (
                  <div
                    key={cov.unitId}
                    className="p-4 rounded-xl bg-[#FAF9F6] border border-stone-200 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-bold text-stone-900">
                      <span>Unidad {cov.unitId.replace('u', '')}</span>
                      <span className="font-mono tabular-nums">
                        {cov.coveredCount}/{cov.totalConcepts} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-stone-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-700 rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="text-[11px] text-stone-600 tabular-nums">
                      {cov.dedicatedCount} láminas propias · {cov.galleryCount} de galería · {cov.pendingCount} pendientes
                    </div>
                    {cov.pendingItems.length > 0 ? (
                      <div className="max-h-28 overflow-y-auto space-y-1 pr-1 pt-1 border-t border-stone-200/80">
                        {cov.pendingItems.map((item) => (
                          <div
                            key={`${item.sceneId}::${item.conceptIndex}`}
                            className="flex items-center justify-between gap-2 text-[11px] text-stone-600"
                          >
                            <span className="truncate font-mono">
                              {item.sceneId} · C{item.conceptIndex + 1}: {item.conceptText}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedUnit(cov.unitId);
                                setSelectedStoryId(item.storyId);
                                setSelectedTarget(item.sceneId);
                                onChangeTab('editor');
                              }}
                              className="text-amber-800 font-semibold hover:underline shrink-0 cursor-pointer"
                            >
                              Editar
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-xs font-medium text-emerald-800">
                        100% de conceptos ilustrados sin repeticiones
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-amber-800" />
                <h3 className="text-base font-bold text-stone-900">
                  Esquemas interactivos por unidad
                </h3>
              </div>
              <span className="font-mono text-xs font-semibold text-stone-700 tabular-nums">
                {DIAGRAM_VISUAL_LIST.filter((d) => Boolean(d.artworkSrc)).length} / {DIAGRAM_VISUAL_LIST.length} con lámina .jpg ({DIAGRAM_VISUAL_LIST.filter((d) => !d.artworkSrc).length} con esquema SVG ilustrado)
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {DIAGRAM_VISUAL_LIST.map((diag) => (
                <div
                  key={diag.type}
                  className="p-3 rounded-xl bg-[#FAF9F6] border border-stone-200 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-mono text-stone-500">
                      Unidad {diag.unitId.replace('u', '')} · {diag.type}
                    </div>
                    <div className="text-xs font-semibold text-stone-900 truncate">
                      {diag.title}
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-mono font-semibold shrink-0 ${
                      diag.artworkSrc
                        ? 'text-emerald-800'
                        : 'text-amber-800'
                    }`}
                  >
                    {diag.artworkSrc ? '.jpg' : 'SVG'}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-stone-900">
                  Gestor de imágenes del glosario ilustrado
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  Sube una nueva imagen o cámbiala por otra de la galería; se actualizará al instante en todas las unidades y glosarios.
                </p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={glossaryManagerQuery}
                  onChange={(e) => setGlossaryManagerQuery(e.target.value)}
                  placeholder="Buscar término del glosario..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-stone-200 rounded-xl"
                />
              </div>
            </div>

            {galleryTarget?.kind === 'glossary' && (
              <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-amber-500/60 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-stone-900">
                    Elige imagen para «{galleryTarget.term}» ({filteredGalleryAssets.length})
                  </span>
                  <div className="flex items-center gap-2">
                    <input
                      type="search"
                      value={galleryQuery}
                      onChange={(e) => setGalleryQuery(e.target.value)}
                      placeholder="Filtrar galería..."
                      className="px-3 py-1.5 text-xs bg-white border border-stone-200 rounded-lg w-48"
                    />
                    <button
                      type="button"
                      onClick={() => setGalleryTarget(null)}
                      aria-label="Cerrar selector"
                      className="p-1.5 rounded-lg border border-stone-200 bg-white text-stone-600 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 max-h-56 overflow-y-auto pr-1">
                  {filteredGalleryAssets.map((imgPath) => {
                    const shortName = imgPath.split('/').pop() ?? imgPath;
                    return (
                      <button
                        key={imgPath}
                        type="button"
                        onClick={() => applyGalleryAsset(imgPath)}
                        className="text-left bg-white border border-stone-200 rounded-lg overflow-hidden hover:border-amber-700 cursor-pointer"
                      >
                        <div className="aspect-[4/3] bg-[#FAF3E3] overflow-hidden">
                          <img
                            src={imgPath}
                            alt={shortName}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-1 text-[10px] font-mono text-stone-600 truncate">
                          {shortName}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[420px] overflow-y-auto pr-1">
              {filteredGlossaryManager.map((entry) => {
                const customImg = glossaryImageOverrides[entry.term];
                const currentImg = customImg || GLOSSARY_IMAGES[entry.term];
                return (
                  <div
                    key={entry.term}
                    className={`p-2.5 rounded-xl border bg-[#FAF9F6] flex gap-2.5 items-start ${
                      customImg ? 'border-sky-300' : 'border-stone-200'
                    }`}
                  >
                    <div className="w-20 aspect-[4/3] shrink-0 rounded-lg overflow-hidden border border-stone-200 bg-[#F8F2E4]">
                      {currentImg ? (
                        <img
                          src={currentImg}
                          alt={entry.term}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] text-stone-500">
                          Sin foto
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="text-xs font-bold text-stone-900 truncate">
                        {entry.term}
                      </div>
                      <div className="text-[10px] font-mono text-stone-500 truncate">
                        {customImg ? 'Imagen personalizada' : entry.unitRef}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <label className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-semibold rounded-md border border-amber-700/70 bg-amber-50 text-amber-900 hover:bg-amber-100 cursor-pointer">
                          <Upload className="w-3 h-3" />
                          <span>Subir</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) =>
                              handleUploadImageFile(e, { kind: 'glossary', term: entry.term })
                            }
                            className="hidden"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setGalleryTarget({ kind: 'glossary', term: entry.term })
                          }
                          className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-semibold rounded-md border border-stone-200 bg-white text-stone-700 hover:border-amber-700 cursor-pointer"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Cambiar</span>
                        </button>
                        {customImg && (
                          <button
                            type="button"
                            onClick={() => {
                              onResetGlossaryImage?.(entry.term);
                              pushNotice(
                                'Imagen restaurada',
                                `«${entry.term}» volvió a su ilustración original.`,
                                'warning'
                              );
                            }}
                            className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-semibold rounded-md border border-stone-200 bg-white text-stone-600 cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'atlas' && (
        <DeveloperAtlasTab
          stories={effectiveStories}
          onOpenStoryPreview={onOpenStoryPreview}
        />
      )}

      {activeTab === 'timeline-map' && (
        <DeveloperTimelineMapTab
          stories={effectiveStories}
          onOpenStoryPreview={onOpenStoryPreview}
        />
      )}

      {activeTab === 'images' && <DeveloperGalleryTab />}

      {activeTab === 'mediateca' && <DeveloperMediatecaTab />}

      {activeTab === 'docs' && <DeveloperReferenceDocsTab />}

      {activeTab === 'structure' && (
        <DeveloperStructureTab
          storiesCount={effectiveStories.length}
          storyOverridesCount={Object.keys(storyOverrides).length}
          glossaryOverridesCount={Object.keys(glossaryImageOverrides).length}
          videoOverridesCount={Object.keys(sceneVideoOverrides).length}
          gamesCount={games.length}
          studentsCount={studentsCount}
          quizzesCount={quizzesCount}
          quizSubmissionsCount={quizSubmissionsCount}
          arcsSubmissionsCount={arcsSubmissionsCount}
        />
      )}

      {(activeTab === 'changes' ||
        activeTab === 'check' ||
        activeTab === 'backup') && (
        <DeveloperMediaTools
          tab={activeTab}
          onNotify={(title, detail, tone = 'info') => pushNotice(title, detail, tone)}
        />
      )}
    </section>
  );
};
