import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  Download,
  FileText,
  Gamepad2,
  GraduationCap,
  Images,
  LayoutGrid,
  Play,
  RotateCcw,
  Trophy,
  Users,
} from 'lucide-react';
import { CHARACTERS } from './data/characters';
import { ALL_STORIES, SECTION_LABELS, UNITS } from './data/curriculum';
import {
  buildSubtopicFragmentIndices,
  CHAPTER_RELICS,
  FRAGMENTS_PER_RELIC,
  FRAGMENTS_PER_SUBTOPIC,
  getRelicByStoryId,
  getSubtopicFragmentCount,
  TOTAL_FRAGMENTS_ALL_CHAPTERS,
} from './data/relicsData';
import { TOPIC_GAMES } from './data/topicGamesData';
import { CharacterId, SectionId, TopicStory, UnitId } from './types/curriculum';
import { CustomGame, ProgressHistoryEvent, SceneVideoOverride, StoryOverride, StudentSurveyResponse, StudioState, StudySheetNote, UserRole } from './types/studio';
import { CharacterAvatar } from './components/CharacterAvatar';
import { CharactersGlossaryView } from './components/CharactersGlossaryView';
import { DeveloperLoginGate } from './components/DeveloperLoginGate';
import { DeveloperStudioView, DeveloperTab } from './components/DeveloperStudioView';
import { DeveloperTimelineMapTab } from './components/DeveloperTimelineMapTab';
import { RelicArtwork } from './components/RelicArtwork';
import { RelicMuralGallery } from './components/RelicMuralGallery';
import { SceneArtwork } from './components/SceneArtwork';
import { StoryReader } from './components/StoryReader';
import { StudentGamesView } from './components/StudentGamesView';
import { StudentLearningPathView } from './components/StudentLearningPathView';
import { StudentProgressExtras } from './components/StudentProgressExtras';
import { TopicGameRunner } from './components/games/TopicGameRunner';
import { TeacherDashboardView, TeacherTab } from './components/TeacherDashboardView';
import { ChapterGalleryModal } from './components/ChapterGalleryViews';
import { CHAPTER_GALLERIES, getStoryGalleryCount } from './data/chapterGalleries';
import { downloadAllImagesAsZip, ZipProgress } from './utils/downloadImagesZip';
import { hydrateImageOverrides } from './utils/imageOverrides';
import {
  applyStoryOverrides,
  buildProgressCsv,
  buildUpdatedMarkdownScript,
  computeStudentGameAccuracy,
  computeStudentQuizAccuracy,
  downloadTextFile,
  extractConceptImageOverrides,
  loadStudioState,
  saveStudioState,
  sortHistoryNewestFirst,
  STUDIO_STORAGE_KEY,
} from './utils/studioStore';

import {
  AcademicQuiz,
  ArcsItem,
  ArcsSubmission,
  AssessmentState,
  LudicSessionRecord,
  ObservationRecord,
  QuizSubmission,
} from './types/assessments';
import { StudentAssessmentsView } from './components/StudentAssessmentsView';
import {
  ASSESSMENTS_STORAGE_KEY,
  createDefaultAssessmentState,
  loadAssessmentState,
  saveAssessmentState,
} from './utils/assessmentStore';
import { CloudSyncButton } from './components/CloudSyncButton';
import { useFirestoreSync } from './utils/firestoreSync';

type StudentTab = 'atlas' | 'atlas-timeline' | 'games' | 'assessments' | 'characters' | 'progress';

export default function App() {
  const [studio, setStudio] = useState<StudioState>(() => loadStudioState());
  const [studentTab, setStudentTab] = useState<StudentTab>('atlas');
  const [progressFocusTarget, setProgressFocusTarget] = useState<{
    unitId: UnitId;
    storyId: string;
    nonce: number;
  } | null>(null);
  const [teacherTab, setTeacherTab] = useState<TeacherTab>('dashboard');
  const [developerTab, setDeveloperTab] = useState<DeveloperTab>('overview');
  const [isDevAuthenticated, setIsDevAuthenticated] = useState(false);

  const [unitFilter, setUnitFilter] = useState<UnitId | 'all'>('all');
  const [sectionFilter, setSectionFilter] = useState<SectionId | 'all'>('all');
  const [storiesLayoutMode, setStoriesLayoutMode] = useState<'glossary' | 'calendar'>('glossary');
  const [openStoryUnits, setOpenStoryUnits] = useState<Record<string, boolean>>({});
  const [activeStoryId, setActiveStoryId] = useState<string | null>(null);
  const [storySceneIdx, setStorySceneIdx] = useState<number>(0);
  const [focusedChallenge, setFocusedChallenge] = useState<{
    gameId: string;
    sceneIndex: number;
  } | null>(null);
  const [unitMuralSummary, setUnitMuralSummary] = useState<{
    unitId: UnitId;
    storyId: string;
  } | null>(null);
  const [launchTopicGameId, setLaunchTopicGameId] = useState<string | null>(null);
  const [heroImgError, setHeroImgError] = useState(false);
  const [failedCovers, setFailedCovers] = useState<Record<string, boolean>>({});
  const [zipProgress, setZipProgress] = useState<ZipProgress | null>(null);
  const [zipError, setZipError] = useState<string | null>(null);
  const [galleryModalState, setGalleryModalState] = useState<{
    unitId: string;
    storyId: string | null;
  } | null>(null);
  const [assessments, setAssessments] = useState<AssessmentState>(() => loadAssessmentState());
  const [assessmentTargetQuizId, setAssessmentTargetQuizId] = useState<string | null>(null);
  const [assessmentTargetUnit, setAssessmentTargetUnit] = useState<UnitId | 'all'>('all');
  const [catalogOpen, setCatalogOpen] = useState(false);

  const cloudSync = useFirestoreSync({
    studio,
    assessments,
    setStudio,
    setAssessments,
  });

  useEffect(() => {
    hydrateImageOverrides();
    if (window.__PORTAL) {
      setStudio((prev) =>
        prev.role === window.__PORTAL ? prev : { ...prev, role: window.__PORTAL! }
      );
    }
  }, []);

  useEffect(() => {
    saveStudioState(studio);
  }, [studio]);

  useEffect(() => {
    saveAssessmentState(assessments);
  }, [assessments]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STUDIO_STORAGE_KEY && event.newValue) {
        setStudio(loadStudioState());
      } else if (event.key === ASSESSMENTS_STORAGE_KEY && event.newValue) {
        setAssessments(loadAssessmentState());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const handleOpenUnitAssessment = (unitId: UnitId) => {
    const unitQuiz = assessments.quizzes.find(
      (q) => q.active && q.unitId === unitId && q.category === 'unidad'
    );
    const fallback = assessments.quizzes.find((q) => q.active && q.unitId === unitId);
    setAssessmentTargetUnit(unitId);
    setAssessmentTargetQuizId(unitQuiz?.id ?? fallback?.id ?? null);
    setUnitMuralSummary(null);
    setFocusedChallenge(null);
    setActiveStoryId(null);
    setStudentTab('assessments');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitQuiz = (submission: QuizSubmission) => {
    setAssessments((prev) => ({
      ...prev,
      quizSubmissions: [submission, ...prev.quizSubmissions],
    }));
    const now = submission.completedAt || new Date().toISOString();
    const scorePercent = Math.round(submission.grade10 * 10);
    const quizMeta = assessments.quizzes.find((q) => q.id === submission.quizId);
    setStudio((prev) => ({
      ...prev,
      students: prev.students.map((st) => {
        if (st.id !== submission.studentId) return st;
        const newEvent: ProgressHistoryEvent = {
          id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          studentId: st.id,
          type: 'quiz_answered',
          title: quizMeta?.title ?? 'Cuestionario',
          detail: `${submission.score}/${submission.total} correctas · ${submission.grade10.toFixed(1)}/10 (${submission.level})`,
          unitId: quizMeta?.unitId ?? 'all',
          scorePercent,
          timestamp: now,
        };
        return {
          ...st,
          history: [newEvent, ...st.history],
          lastActiveAt: now,
        };
      }),
    }));
  };

  const handleSubmitArcs = (submission: ArcsSubmission) => {
    setAssessments((prev) => ({
      ...prev,
      arcsSubmissions: [submission, ...prev.arcsSubmissions],
    }));
    const now = submission.completedAt || new Date().toISOString();
    setStudio((prev) => ({
      ...prev,
      students: prev.students.map((st) =>
        st.id === submission.studentId ? { ...st, lastActiveAt: now } : st
      ),
    }));
  };

  const handleSaveQuiz = (quiz: AcademicQuiz) => {
    setAssessments((prev) => {
      const exists = prev.quizzes.some((q) => q.id === quiz.id);
      return {
        ...prev,
        quizzes: exists
          ? prev.quizzes.map((q) => (q.id === quiz.id ? quiz : q))
          : [...prev.quizzes, quiz],
      };
    });
  };

  const handleDeleteQuiz = (quizId: string) => {
    setAssessments((prev) => ({
      ...prev,
      quizzes: prev.quizzes.filter((q) => q.id !== quizId),
    }));
  };

  const handleSaveArcsItems = (items: ArcsItem[]) => {
    setAssessments((prev) => ({
      ...prev,
      arcsItems: items,
    }));
  };

  const handleResetAssessments = () => {
    setAssessments(createDefaultAssessmentState());
  };

  const handleSaveObservation = (record: ObservationRecord) => {
    setAssessments((prev) => ({
      ...prev,
      observations: [record, ...prev.observations],
    }));
  };

  const handleDeleteObservation = (id: string) => {
    setAssessments((prev) => ({
      ...prev,
      observations: prev.observations.filter((o) => o.id !== id),
    }));
  };

  const handleSaveLudicSession = (record: LudicSessionRecord) => {
    setAssessments((prev) => ({
      ...prev,
      ludicSessions: [record, ...prev.ludicSessions],
    }));
  };

  const handleDeleteLudicSession = (id: string) => {
    setAssessments((prev) => ({
      ...prev,
      ludicSessions: prev.ludicSessions.filter((s) => s.id !== id),
    }));
  };

  const { stories: effectiveStories } = useMemo(
    () => applyStoryOverrides(ALL_STORIES, studio.storyOverrides),
    [studio.storyOverrides]
  );

  const conceptImageOverrides = useMemo(
    () => extractConceptImageOverrides(studio.storyOverrides),
    [studio.storyOverrides]
  );

  const glossaryImageOverrides = studio.glossaryImageOverrides ?? {};
  const sceneVideoOverrides = studio.sceneVideoOverrides ?? {};

  const activeStudent = useMemo(
    () =>
      studio.students.find((s) => s.id === studio.activeStudentId) ?? studio.students[0],
    [studio.students, studio.activeStudentId]
  );

  const completedIds = activeStudent?.completedStoryIds ?? [];
  const activeStory = activeStoryId
    ? effectiveStories.find((s) => s.id === activeStoryId) ?? null
    : null;

  const setRole = (role: UserRole) => {
    setActiveStoryId(null);
    setFocusedChallenge(null);
    setUnitMuralSummary(null);
    setStudio((prev) => ({ ...prev, role }));
  };

  const appendHistoryForActiveStudent = (
    updater: (student: StudioState['students'][number]) => StudioState['students'][number]
  ) => {
    setStudio((prev) => ({
      ...prev,
      students: prev.students.map((st) =>
        st.id === prev.activeStudentId ? updater(st) : st
      ),
    }));
  };

  const handleCompleteStory = (storyId: string) => {
    const stObj = effectiveStories.find((s) => s.id === storyId);
    const now = new Date().toISOString();
    appendHistoryForActiveStudent((st) => {
      const alreadyDone = st.completedStoryIds.includes(storyId);
      const nextCompleted = alreadyDone ? st.completedStoryIds : [...st.completedStoryIds, storyId];
      const newEvent: ProgressHistoryEvent = {
        id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        studentId: st.id,
        type: 'story_completed',
        title: `${alreadyDone ? 'Repasó' : 'Completó'}: ${stObj?.title ?? storyId}`,
        detail: `${stObj?.chapterTitle ?? 'Historia'} · ${stObj?.scenes.length ?? 5} escenas`,
        unitId: stObj?.unitId,
        sectionId: stObj?.sectionId,
        scorePercent: 100,
        timestamp: now,
      };
      return {
        ...st,
        completedStoryIds: nextCompleted,
        history: [newEvent, ...st.history].slice(0, 120),
        lastActiveAt: now,
      };
    });
  };

  const handleSceneViewed = (story: TopicStory, sceneId: string, sceneTitle: string) => {
    const now = new Date().toISOString();
    appendHistoryForActiveStudent((st) => {
      if (st.scenesReadIds.includes(sceneId)) {
        return { ...st, lastActiveAt: now };
      }
      const newEvent: ProgressHistoryEvent = {
        id: `ev-sc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        studentId: st.id,
        type: 'scene_read',
        title: `Leyó escena: ${sceneTitle}`,
        detail: `${story.title} (${story.chapterTitle})`,
        unitId: story.unitId,
        sectionId: story.sectionId,
        timestamp: now,
      };
      return {
        ...st,
        scenesReadIds: [...st.scenesReadIds, sceneId],
        history: [newEvent, ...st.history].slice(0, 120),
        lastActiveAt: now,
      };
    });
  };

  const handleQuizAnswered = (story: TopicStory, sceneId: string, correct: boolean) => {
    const now = new Date().toISOString();
    appendHistoryForActiveStudent((st) => {
      const newEvent: ProgressHistoryEvent = {
        id: `ev-qz-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        studentId: st.id,
        type: 'quiz_answered',
        title: `Cuestionario: ${story.title}`,
        detail: correct ? 'Respuesta correcta a la primera' : 'Intento con retroalimentación',
        unitId: story.unitId,
        sectionId: story.sectionId,
        scorePercent: correct ? 100 : 0,
        timestamp: now,
      };
      return {
        ...st,
        quizAttempts: [
          ...st.quizAttempts,
          { storyId: story.id, sceneId, unitId: story.unitId, correct, timestamp: now },
        ],
        history: [newEvent, ...st.history].slice(0, 120),
        lastActiveAt: now,
      };
    });
  };

  const handleRecordGameResult = (game: CustomGame, score: number, total: number) => {
    const now = new Date().toISOString();
    const pct = Math.round((score / Math.max(1, total)) * 100);
    appendHistoryForActiveStudent((st) => {
      const newEvent: ProgressHistoryEvent = {
        id: `ev-gm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        studentId: st.id,
        type: 'game_completed',
        title: `Juego: ${game.title}`,
        detail: `${score} de ${total} aciertos`,
        unitId: game.unitId,
        scorePercent: pct,
        timestamp: now,
      };
      return {
        ...st,
        gameResults: [
          ...st.gameResults,
          { gameId: game.id, gameTitle: game.title, unitId: game.unitId, score, total, timestamp: now },
        ],
        history: [newEvent, ...st.history].slice(0, 120),
        lastActiveAt: now,
      };
    });
  };

  const handleUnlockRelicFragment = (
    storyId: string,
    sceneIndex: number,
    earnedCount = FRAGMENTS_PER_SUBTOPIC
  ) => {
    const now = new Date().toISOString();
    const relic = getRelicByStoryId(storyId);
    const newIndices = buildSubtopicFragmentIndices(sceneIndex, earnedCount);
    if (newIndices.length === 0) return;

    appendHistoryForActiveStudent((st) => {
      const prevMap = st.relicFragments ?? {};
      const prevFrags = prevMap[storyId] ?? [];
      const mergedSet = new Set<number>([...prevFrags, ...newIndices]);
      if (mergedSet.size === prevFrags.length) return st;

      const addedCount = mergedSet.size - prevFrags.length;
      const nextFrags = Array.from(mergedSet).sort((a, b) => a - b);
      const nextMap = { ...prevMap, [storyId]: nextFrags };
      const prevUnlocked = st.unlockedRelics ?? [];
      const justCompletedRelic =
        nextFrags.length >= FRAGMENTS_PER_RELIC && !prevUnlocked.includes(storyId);
      const nextUnlocked = justCompletedRelic ? [...prevUnlocked, storyId] : prevUnlocked;

      const fragName = relic?.fragmentLabels[sceneIndex] ?? `Subtema ${sceneIndex + 1}`;
      const event: ProgressHistoryEvent = {
        id: `ev-rel-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        studentId: st.id,
        type: 'game_completed',
        title: justCompletedRelic
          ? `¡Reliquia unida!: ${relic?.relicName ?? storyId} (25/25)`
          : `+${addedCount} fragmento${addedCount === 1 ? '' : 's'}: ${fragName} (${relic?.relicName ?? storyId})`,
        detail: justCompletedRelic
          ? '25/25 fragmentos reunidos y agregados a tu colección'
          : `${nextFrags.length} de ${FRAGMENTS_PER_RELIC} fragmentos completados`,
        unitId: relic?.unitId,
        scorePercent: Math.round((nextFrags.length / FRAGMENTS_PER_RELIC) * 100),
        timestamp: now,
      };

      return {
        ...st,
        relicFragments: nextMap,
        unlockedRelics: nextUnlocked,
        history: [event, ...st.history].slice(0, 120),
        lastActiveAt: now,
      };
    });
  };

  const handleAddStudent = (
    name: string,
    parallel: string,
    avatarCharacter: CharacterId,
    schedule = 'Matutino · 07:30–12:30',
    accessCode?: string
  ) => {
    const newId = `stu-${Date.now()}`;
    const now = new Date().toISOString();
    const safeCode =
      accessCode?.trim().toUpperCase() ||
      `ECU-${parallel.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase() || '5E'}-${Math.floor(
        1000 + Math.random() * 9000
      )}`;
    setStudio((prev) => ({
      ...prev,
      activeStudentId: newId,
      students: [
        ...prev.students,
        {
          id: newId,
          name,
          parallel,
          schedule: schedule.trim() || 'Matutino · 07:30–12:30',
          accessCode: safeCode,
          avatarCharacter,
          completedStoryIds: [],
          scenesReadIds: [],
          quizAttempts: [],
          gameResults: [],
          history: [],
          lastActiveAt: now,
          relicFragments: {},
          unlockedRelics: [],
        },
      ],
    }));
  };

  const handleSaveStoryOverride = (storyId: string, override: StoryOverride) => {
    setStudio((prev) => ({
      ...prev,
      storyOverrides: {
        ...prev.storyOverrides,
        [storyId]: override,
      },
    }));
  };

  const handleResetStoryOverride = (storyId: string, sceneId?: string) => {
    setStudio((prev) => {
      const current = prev.storyOverrides[storyId];
      if (!current) return prev;
      if (!sceneId) {
        const nextOverrides = { ...prev.storyOverrides };
        delete nextOverrides[storyId];
        return { ...prev, storyOverrides: nextOverrides };
      }
      const nextScenes = { ...(current.scenes ?? {}) };
      delete nextScenes[sceneId];
      return {
        ...prev,
        storyOverrides: {
          ...prev.storyOverrides,
          [storyId]: {
            ...current,
            scenes: nextScenes,
            updatedAt: new Date().toISOString(),
          },
        },
      };
    });
  };

  const handleSaveGlossaryImage = (term: string, src: string) => {
    setStudio((prev) => ({
      ...prev,
      glossaryImageOverrides: {
        ...(prev.glossaryImageOverrides ?? {}),
        [term]: src,
      },
    }));
  };

  const handleResetGlossaryImage = (term: string) => {
    setStudio((prev) => {
      const next = { ...(prev.glossaryImageOverrides ?? {}) };
      delete next[term];
      return { ...prev, glossaryImageOverrides: next };
    });
  };

  const handleSaveSceneVideoOverride = (sceneId: string, override: SceneVideoOverride) => {
    setStudio((prev) => ({
      ...prev,
      sceneVideoOverrides: {
        ...(prev.sceneVideoOverrides ?? {}),
        [sceneId]: override,
      },
    }));
  };

  const handleResetSceneVideoOverride = (sceneId: string) => {
    setStudio((prev) => {
      const next = { ...(prev.sceneVideoOverrides ?? {}) };
      delete next[sceneId];
      return { ...prev, sceneVideoOverrides: next };
    });
  };

  const handleSubmitSurvey = (
    survey: Omit<StudentSurveyResponse, 'id' | 'studentId' | 'createdAt'>
  ) => {
    if (!activeStudent) return;
    const entry: StudentSurveyResponse = {
      ...survey,
      id: `sv-${Date.now()}`,
      studentId: activeStudent.id,
      createdAt: new Date().toISOString(),
    };
    setStudio((prev) => ({
      ...prev,
      students: prev.students.map((st) =>
        st.id === activeStudent.id
          ? {
              ...st,
              surveys: [entry, ...(st.surveys ?? [])],
              lastActiveAt: entry.createdAt,
            }
          : st
      ),
    }));
  };

  const handleSaveStudySheet = (
    sheet: Omit<StudySheetNote, 'id' | 'studentId' | 'createdAt'>
  ) => {
    if (!activeStudent) return;
    const entry: StudySheetNote = {
      ...sheet,
      id: `sh-${Date.now()}`,
      studentId: activeStudent.id,
      createdAt: new Date().toISOString(),
    };
    setStudio((prev) => ({
      ...prev,
      students: prev.students.map((st) =>
        st.id === activeStudent.id
          ? {
              ...st,
              studySheets: [entry, ...(st.studySheets ?? [])],
              lastActiveAt: entry.createdAt,
            }
          : st
      ),
    }));
  };

  const handleDeleteStudySheet = (sheetId: string) => {
    if (!activeStudent) return;
    setStudio((prev) => ({
      ...prev,
      students: prev.students.map((st) =>
        st.id === activeStudent.id
          ? {
              ...st,
              studySheets: (st.studySheets ?? []).filter((sh) => sh.id !== sheetId),
            }
          : st
      ),
    }));
  };

  const handleSaveGame = (game: CustomGame) => {
    setStudio((prev) => {
      const exists = prev.customGames.some((g) => g.id === game.id);
      return {
        ...prev,
        customGames: exists
          ? prev.customGames.map((g) => (g.id === game.id ? game : g))
          : [game, ...prev.customGames],
      };
    });
  };

  const handleDeleteGame = (gameId: string) => {
    setStudio((prev) => ({
      ...prev,
      customGames: prev.customGames.filter((g) => g.id !== gameId),
    }));
  };

  const handleExportStudioJson = () => {
    const bundle = {
      ...studio,
      assessments,
      exportedAt: new Date().toISOString(),
    };
    downloadTextFile(
      'relatos-ecuador-respaldo.json',
      JSON.stringify(bundle, null, 2),
      'application/json;charset=utf-8'
    );
  };

  const handleImportStudioJson = (jsonText: string) => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<StudioState> & {
        assessments?: Partial<AssessmentState>;
      };
      if (!Array.isArray(parsed.students) || !Array.isArray(parsed.customGames)) {
        return { ok: false, message: 'El archivo JSON no tiene el formato esperado.' };
      }
      const importedStudents = parsed.students!;
      setStudio((prev) => ({
        ...prev,
        activeStudentId: importedStudents.some((s) => s.id === prev.activeStudentId)
          ? prev.activeStudentId
          : importedStudents[0]?.id ?? prev.activeStudentId,
        students: importedStudents,
        customGames: parsed.customGames!,
        storyOverrides: parsed.storyOverrides ?? {},
        glossaryImageOverrides: parsed.glossaryImageOverrides ?? prev.glossaryImageOverrides ?? {},
        sceneVideoOverrides: parsed.sceneVideoOverrides ?? prev.sceneVideoOverrides ?? {},
      }));
      if (parsed.assessments && typeof parsed.assessments === 'object') {
        const defaults = createDefaultAssessmentState();
        setAssessments({
          quizzes:
            Array.isArray(parsed.assessments.quizzes) && parsed.assessments.quizzes.length > 0
              ? parsed.assessments.quizzes
              : defaults.quizzes,
          arcsItems:
            Array.isArray(parsed.assessments.arcsItems) && parsed.assessments.arcsItems.length > 0
              ? parsed.assessments.arcsItems
              : defaults.arcsItems,
          quizSubmissions: Array.isArray(parsed.assessments.quizSubmissions)
            ? parsed.assessments.quizSubmissions
            : [],
          arcsSubmissions: Array.isArray(parsed.assessments.arcsSubmissions)
            ? parsed.assessments.arcsSubmissions
            : [],
          observations: Array.isArray(parsed.assessments.observations)
            ? parsed.assessments.observations
            : [],
          ludicSessions: Array.isArray(parsed.assessments.ludicSessions)
            ? parsed.assessments.ludicSessions
            : [],
        });
      }
      return {
        ok: true,
        message: parsed.assessments
          ? 'Respaldo completo (estudio y cuestionarios) importado y aplicado.'
          : 'Respaldo importado y aplicado correctamente.',
      };
    } catch {
      return { ok: false, message: 'No se pudo leer el archivo JSON.' };
    }
  };

  const handleDownloadImagesZip = async () => {
    if (zipProgress) return;
    setZipError(null);
    try {
      await downloadAllImagesAsZip((progress) => setZipProgress(progress));
    } catch (err) {
      setZipError(
        err instanceof Error
          ? err.message
          : 'No se pudo generar el archivo ZIP con las imágenes.'
      );
    } finally {
      setZipProgress(null);
    }
  };

  const handleOpenStory = (story: TopicStory, initialSceneIdx = 0) => {
    setFocusedChallenge(null);
    setUnitMuralSummary(null);
    setStorySceneIdx(initialSceneIdx);
    setActiveStoryId(story.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleContinueReading = () => {
    const nextUnfinished =
      effectiveStories.find((s) => !completedIds.includes(s.id)) ?? effectiveStories[0];
    handleOpenStory(nextUnfinished);
  };

  const handleNextStoryFromReader = () => {
    if (!activeStory) return;
    const idx = effectiveStories.findIndex((s) => s.id === activeStory.id);
    const next = effectiveStories[idx + 1];
    if (next) {
      handleOpenStory(next);
    } else {
      setActiveStoryId(null);
    }
  };

  const filteredStories = effectiveStories.filter((s) => {
    const uOk = unitFilter === 'all' || s.unitId === unitFilter;
    const sOk = sectionFilter === 'all' || s.sectionId === sectionFilter;
    return uOk && sOk;
  });

  const visibleUnits = UNITS.filter((u) => unitFilter === 'all' || u.id === unitFilter);
  const storiesForceOpen = unitFilter !== 'all' || sectionFilter !== 'all';
  const allStoryUnitsOpen =
    visibleUnits.length > 0 &&
    visibleUnits.every((u) => storiesForceOpen || Boolean(openStoryUnits[u.id]));

  const toggleStoryUnitOpen = (unitId: string) => {
    setOpenStoryUnits((prev) => ({ ...prev, [unitId]: !prev[unitId] }));
  };

  const handleToggleAllStoryUnits = () => {
    const nextVal = !allStoryUnitsOpen;
    const nextMap: Record<string, boolean> = {};
    UNITS.forEach((u) => {
      nextMap[u.id] = nextVal;
    });
    setOpenStoryUnits(nextMap);
  };

  if (unitMuralSummary && activeStudent) {
    const unitMeta = UNITS.find((u) => u.id === unitMuralSummary.unitId);
    const summaryStory = effectiveStories.find((s) => s.id === unitMuralSummary.storyId);
    const summaryIdx = summaryStory
      ? effectiveStories.findIndex((s) => s.id === summaryStory.id)
      : -1;
    const nextStoryObj =
      summaryIdx >= 0 && summaryIdx < effectiveStories.length - 1
        ? effectiveStories[summaryIdx + 1]
        : null;

    return (
      <div className="min-h-screen bg-[#FAF9F6] text-stone-900 pb-12">
        <div className="border-b border-stone-200 bg-white/95 backdrop-blur-sm sticky top-0 z-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => {
                  setUnitMuralSummary(null);
                  if (summaryStory) {
                    setActiveStoryId(summaryStory.id);
                    setStorySceneIdx(Math.max(0, summaryStory.scenes.length - 1));
                  }
                }}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-stone-700 hover:text-stone-900 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Volver al relato</span>
              </button>
              <span className="hidden sm:inline text-xs sm:text-sm font-bold text-stone-900 truncate">
                Lámina de la Unidad {unitMeta?.number ?? ''} · Lo completado en Mi progreso
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setUnitMuralSummary(null);
                  setActiveStoryId(null);
                  setStudentTab('progress');
                }}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-stone-300 bg-white text-stone-800 hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Trophy className="w-3.5 h-3.5 text-amber-700" />
                <span>Ver todo en Mi progreso</span>
              </button>
              <button
                type="button"
                onClick={() => handleOpenUnitAssessment(unitMuralSummary.unitId)}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-emerald-700 bg-emerald-50 text-emerald-900 hover:bg-emerald-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Cuestionario U{unitMeta?.number ?? ''}</span>
              </button>
              {nextStoryObj && (
                <button
                  type="button"
                  onClick={() => handleOpenStory(nextStoryObj, 0)}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-emerald-700 text-white hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Siguiente tema</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <h1 className="text-base sm:text-lg font-bold text-emerald-950">
                  {summaryStory
                    ? `Completaste: ${summaryStory.title}`
                    : `Unidad ${unitMeta?.number ?? ''}: avance de tu lámina`}
                </h1>
                <p className="text-xs sm:text-sm text-emerald-900/90">
                  Esta es únicamente la lámina correspondiente a la Unidad {unitMeta?.number ?? ''}. Las secciones con fragmentos ya se iluminan a color.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setUnitMuralSummary(null);
                setActiveStoryId(null);
                setStudentTab('atlas');
              }}
              className="min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-lg border border-emerald-300 bg-white text-emerald-950 hover:bg-emerald-100/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Volver al atlas
            </button>
          </div>

          <RelicMuralGallery
            onlyUnitId={unitMuralSummary.unitId}
            highlightStoryId={unitMuralSummary.storyId}
            relicFragments={activeStudent.relicFragments ?? {}}
            unlockedRelics={activeStudent.unlockedRelics ?? []}
            onPlayStoryGame={(gameId) => {
              setUnitMuralSummary(null);
              setActiveStoryId(null);
              setLaunchTopicGameId(gameId);
              setStudentTab('games');
            }}
          />
        </main>
      </div>
    );
  }

  if (focusedChallenge) {
    const focusedGame = TOPIC_GAMES.find((g) => g.id === focusedChallenge.gameId);
    if (focusedGame) {
      const targetStory = effectiveStories.find((s) => s.id === focusedGame.storyId);
      const totalScenes = targetStory?.scenes.length ?? 5;
      const clampedIdx = Math.min(Math.max(0, focusedChallenge.sceneIndex), Math.max(0, totalScenes - 1));
      const sceneMeta = targetStory?.scenes[clampedIdx];
      const descriptor: CustomGame = {
        id: focusedGame.id,
        title: `${focusedGame.gameTitle} · Escena ${clampedIdx + 1}`,
        description: sceneMeta?.title ?? focusedGame.shortDescription,
        kind:
          focusedGame.engine === 'timeline' || focusedGame.engine === 'comic-order'
            ? 'secuencia'
            : focusedGame.engine === 'memory' || focusedGame.engine === 'connect-lines'
            ? 'emparejar'
            : 'trivia',
        unitId: focusedGame.unitId,
        guideCharacter: focusedGame.guideCharacter,
        createdBy: 'sistema',
        updatedAt: '2026-12-21T00:00:00.000Z',
      };
      return (
        <div className="min-h-screen bg-[#FAF9F6] text-stone-900">
          <div className="border-b border-stone-200 bg-white/95 backdrop-blur-sm sticky top-0 z-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setFocusedChallenge(null)}
                className="min-h-[40px] inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-stone-700 hover:text-stone-900 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Volver al relato</span>
              </button>
              <span className="text-xs sm:text-sm font-bold text-stone-900 truncate">
                Reto · Escena {clampedIdx + 1}: {sceneMeta?.title ?? focusedGame.title}
              </span>
            </div>
          </div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <TopicGameRunner
              key={`${focusedGame.id}-scene-${clampedIdx}`}
              game={focusedGame}
              lockedSceneIndex={clampedIdx}
              relicFragments={activeStudent.relicFragments?.[focusedGame.storyId] ?? []}
              onUnlockFragment={handleUnlockRelicFragment}
              onFinish={(score, total) => handleRecordGameResult(descriptor, score, total)}
              onClose={() => setFocusedChallenge(null)}
              onAdvanceNextScene={() => {
                const nextIdx = Math.min(totalScenes - 1, clampedIdx + 1);
                setFocusedChallenge(null);
                setStorySceneIdx(nextIdx);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onViewUnitMural={() => {
                handleCompleteStory(focusedGame.storyId);
                setFocusedChallenge(null);
                setUnitMuralSummary({
                  unitId: focusedGame.unitId,
                  storyId: focusedGame.storyId,
                });
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </div>
        </div>
      );
    }
  }

  if (activeStory) {
    const idx = effectiveStories.findIndex((s) => s.id === activeStory.id);
    const hasNext = idx >= 0 && idx < effectiveStories.length - 1;
    const matchingGame = TOPIC_GAMES.find((g) => g.storyId === activeStory.id);
    const storyFrags = activeStudent?.relicFragments?.[activeStory.id] ?? [];
    const allFiveChallengesDone =
      activeStory.scenes.length > 0 &&
      activeStory.scenes.every((_, sIdx) => getSubtopicFragmentCount(storyFrags, sIdx) > 0);
    return (
      <StoryReader
        story={activeStory}
        sceneIndex={storySceneIdx}
        onSceneIndexChange={setStorySceneIdx}
        relicFragments={storyFrags}
        isCompleted={completedIds.includes(activeStory.id)}
        conceptImageOverrides={conceptImageOverrides}
        glossaryImageOverrides={glossaryImageOverrides}
        sceneVideoOverrides={sceneVideoOverrides}
        onComplete={(storyId) => {
          handleCompleteStory(storyId);
          if (allFiveChallengesDone) {
            setUnitMuralSummary({
              unitId: activeStory.unitId,
              storyId: activeStory.id,
            });
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }}
        onSceneViewed={handleSceneViewed}
        onQuizAnswered={handleQuizAnswered}
        onClose={() => {
          setFocusedChallenge(null);
          setActiveStoryId(null);
        }}
        onNextStory={hasNext ? handleNextStoryFromReader : undefined}
        onStartGame={
          matchingGame
            ? (sceneIdx) => {
                setStorySceneIdx(sceneIdx);
                setFocusedChallenge({ gameId: matchingGame.id, sceneIndex: sceneIdx });
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            : undefined
        }
        onOpenAssessment={handleOpenUnitAssessment}
      />
    );
  }

  const navItems =
    studio.role === 'estudiante'
      ? ([
          { id: 'atlas', label: 'Historias' },
          { id: 'atlas-timeline', label: 'Atlas y timeline' },
          { id: 'games', label: 'Juegos' },
          { id: 'assessments', label: 'Cuestionarios' },
          { id: 'characters', label: 'Glosario' },
          { id: 'progress', label: 'Mi progreso' },
        ] as const)
      : studio.role === 'profesor'
      ? ([
          { id: 'dashboard', label: 'Dashboard' },
          { id: 'overview', label: 'Indicadores' },
          { id: 'students', label: 'Estudiantes' },
          { id: 'progress', label: 'Progresos' },
          { id: 'games', label: 'Juegos' },
          { id: 'relics', label: 'Reliquias' },
          { id: 'curriculum', label: 'Currículo' },
          { id: 'timeline-map', label: 'Mapa' },
          { id: 'cuestionarios', label: 'Cuestionarios' },
          { id: 'feedback', label: 'Fichas' },
          { id: 'history', label: 'Histórico' },
        ] as const)
      : isDevAuthenticated
      ? ([
          { id: 'overview', label: 'Panel' },
          { id: 'editor', label: 'Guion' },
          { id: 'videos', label: 'Videos' },
          { id: 'games', label: 'Juegos' },
          { id: 'assets', label: 'Cobertura' },
          { id: 'atlas', label: 'Culturas' },
          { id: 'timeline-map', label: 'Mapa' },
          { id: 'mediateca', label: 'Mediateca' },
          { id: 'docs', label: 'Documentos' },
          { id: 'structure', label: 'Estructura' },
        ] as const)
      : ([] as const);

  const isNavActive = (id: string) => {
    if (studio.role === 'estudiante') return studentTab === id;
    if (studio.role === 'profesor') return teacherTab === id;
    return developerTab === id;
  };

  const handleNavClick = (id: string) => {
    if (studio.role === 'estudiante') setStudentTab(id as StudentTab);
    else if (studio.role === 'profesor') setTeacherTab(id as TeacherTab);
    else setDeveloperTab(id as DeveloperTab);
  };

  const studentQuizAcc = activeStudent ? computeStudentQuizAccuracy(activeStudent) : null;
  const studentGameAcc = activeStudent ? computeStudentGameAccuracy(activeStudent) : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#1C1917]">
      {/* Strict 3-Zone Top Bar */}
      <header className="border-b border-stone-200 bg-white/95 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => {
              setRole('estudiante');
              setStudentTab('atlas');
            }}
            className="font-display text-lg sm:text-xl font-bold tracking-tight text-stone-900 whitespace-nowrap shrink-0 text-left"
          >
            Relatos del Ecuador
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-600">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  isNavActive(item.id)
                    ? 'border-amber-700 text-stone-900 font-semibold'
                    : 'border-transparent hover:text-stone-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            {studio.role === 'estudiante' && (
              <button
                type="button"
                onClick={handleContinueReading}
                className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-amber-700 rounded-lg hover:bg-amber-800 transition-colors whitespace-nowrap shrink-0"
              >
                {completedIds.length > 0 ? 'Continuar lectura' : 'Empezar lectura'}
              </button>
            )}
            {studio.role === 'profesor' && (
              <button
                type="button"
                onClick={() =>
                  downloadTextFile(
                    'informe-avance-5egb.csv',
                    buildProgressCsv(studio.students),
                    'text/csv;charset=utf-8'
                  )
                }
                className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-amber-700 rounded-lg hover:bg-amber-800 transition-colors whitespace-nowrap shrink-0"
              >
                Exportar reporte
              </button>
            )}
            {studio.role === 'desarrollador' && (
              <button
                type="button"
                onClick={() =>
                  downloadTextFile(
                    'guion-editado-relatos-ecuador.md',
                    buildUpdatedMarkdownScript(effectiveStories),
                    'text/markdown;charset=utf-8'
                  )
                }
                className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-amber-700 rounded-lg hover:bg-amber-800 transition-colors whitespace-nowrap shrink-0"
              >
                Exportar guion (.md)
              </button>
            )}
            <CloudSyncButton
              isCloudConnected={cloudSync.isCloudConnected}
              isSyncing={cloudSync.isSyncing}
              lastSyncedAt={cloudSync.lastSyncedAt}
              syncError={cloudSync.syncError}
              onSyncNow={cloudSync.pushAllLocalToCloud}
            />
          </div>
        </div>

        {/* Mobile navigation row */}
        <div className="md:hidden border-t border-stone-200 px-4 py-2 flex items-center gap-4 overflow-x-auto text-xs font-medium text-stone-600">
          {navItems.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleNavClick(tab.id)}
              className={`py-1 whitespace-nowrap shrink-0 ${
                isNavActive(tab.id) ? 'text-amber-800 font-bold' : 'text-stone-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {/* Role & Profile Switcher Ribbon */}
      <div className="border-b border-stone-200 bg-[#F3F1EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-bold uppercase tracking-wide text-stone-500 mr-1">
              Vista:
            </span>
            <div className="inline-flex p-0.5 bg-white border border-stone-200 rounded-xl">
              <button
                type="button"
                onClick={() => setRole('estudiante')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  studio.role === 'estudiante'
                    ? 'bg-stone-900 text-white'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" />
                <span>Estudiante</span>
              </button>
              <button
                type="button"
                onClick={() => setRole('profesor')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  studio.role === 'profesor'
                    ? 'bg-stone-900 text-white'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Profesor</span>
              </button>
              <button
                type="button"
                onClick={() => setRole('desarrollador')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  studio.role === 'desarrollador'
                    ? 'bg-stone-900 text-white'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Desarrollador</span>
              </button>
            </div>
          </div>

          {studio.role === 'estudiante' && activeStudent && (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-stone-500 hidden sm:inline">Estudiante activo:</span>
              <select
                value={activeStudent.id}
                onChange={(e) =>
                  setStudio((prev) => ({ ...prev, activeStudentId: e.target.value }))
                }
                aria-label="Cambiar estudiante activo"
                className="px-2.5 py-1.5 text-xs font-semibold bg-white border border-stone-200 rounded-lg text-stone-900"
              >
                {studio.students.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.name} · {st.parallel}
                  </option>
                ))}
              </select>
              <span className="font-mono text-stone-600 tabular-nums hidden sm:inline">
                {completedIds.length}/{effectiveStories.length}
              </span>
            </div>
          )}

          {studio.role === 'profesor' && (
            <div className="text-xs text-stone-600 font-mono tabular-nums">
              {studio.students.length} estudiantes · {studio.customGames.length} juegos activos
            </div>
          )}

          {studio.role === 'desarrollador' && (
            <div className="text-xs text-stone-600 font-mono tabular-nums">
              {Object.keys(studio.storyOverrides).length} temas editados · {studio.customGames.length}{' '}
              juegos
            </div>
          )}
        </div>
      </div>

      <main className="flex-1">
        {/* === STUDENT ROLE === */}
        {studio.role === 'estudiante' && studentTab === 'atlas' && (() => {
          const renderAtlas = (catalogSection: React.ReactNode) => (
            <>
              {/* Hero Section */}
              <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
                  <div className="text-xs font-medium text-amber-800">
                    Estudios Sociales 5.º EGB · Unidades 3 a 6
                  </div>
                  <h1 className="text-3xl sm:text-5xl font-bold text-stone-900 leading-[1.12] text-balance">
                    Aprende la historia del Ecuador a través de relatos ilustrados
                  </h1>
                  <p className="text-base text-stone-600 leading-relaxed max-w-xl">
                    Analizamos cada capítulo y sección del libro escolar para convertirlos en 18
                    historias interactivas con escenas ilustradas, juegos y cuatro personajes que
                    explican cada tema de forma sencilla.
                  </p>
                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <button
                      type="button"
                      onClick={() => handleOpenStory(effectiveStories[0])}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-stone-900 text-white hover:bg-amber-700 transition-colors whitespace-nowrap"
                    >
                      <Play className="w-4 h-4" />
                      <span>Abrir primera historia</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStudentTab('games')}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold rounded-xl border border-stone-300 bg-white text-stone-800 hover:border-amber-700 hover:text-amber-800 transition-colors whitespace-nowrap"
                    >
                      <Gamepad2 className="w-4 h-4" />
                      <span>Jugar retos ({18 + studio.customGames.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStudentTab('characters')}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-700 hover:text-amber-800 transition-colors whitespace-nowrap"
                    >
                      <span>Ver glosario</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <div className="relative rounded-2xl overflow-hidden border border-stone-200 bg-[#FAF3E3] h-full min-h-[260px] aspect-video lg:aspect-auto">
                    {!heroImgError ? (
                      <img
                        src="/src/assets/images/hero_ecuador_watercolor_1797460809779.jpg"
                        alt="Ilustración panorámica en acuarela de Amaru, Sisa, Inti y Killa observando los Andes, la Amazonía y Galápagos"
                        referrerPolicy="no-referrer"
                        onError={() => setHeroImgError(true)}
                        className="w-full h-full object-cover storybook-pan"
                      />
                    ) : (
                      <SceneArtwork
                        illustrationKey="hero-atlas"
                        alt="Ilustración panorámica de Ecuador con Amaru, Sisa, los Andes, la Amazonía y Galápagos"
                      />
                    )}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-5 text-white">
                      <div className="text-xs text-amber-200 font-medium">
                        Unidad 3 a 6 · Historia, geografía y convivencia
                      </div>
                      <div className="text-base font-bold mt-0.5">
                        Amaru, Sisa, Inti y Killa te guían desde Valdivia hasta el Ecuador actual
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Ruta del Aprendizaje (moved between hero and 4-column unit overview strip) */}
              {activeStudent ? (
                <StudentLearningPathView
                  embedded
                  stories={effectiveStories}
                  student={activeStudent}
                  catalogSection={catalogSection}
                  onOpenStory={(st, sceneIdx = 0) => handleOpenStory(st, sceneIdx)}
                  onPlayTopicGame={(gameId) => {
                    setLaunchTopicGameId(gameId);
                    setStudentTab('games');
                  }}
                  onOpenProgressRelic={(unitId, storyId) => {
                    setProgressFocusTarget({ unitId, storyId, nonce: Date.now() });
                    setStudentTab('progress');
                  }}
                  onOpenUnitAssessment={handleOpenUnitAssessment}
                />
              ) : (
                catalogSection
              )}

            </section>
            </>
          );
          return renderAtlas(
            <section id="catalogo-historias" className="space-y-3">
              <button
                type="button"
                onClick={() => setCatalogOpen((prev) => !prev)}
                aria-expanded={catalogOpen}
                className={`w-full rounded-2xl border-2 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 transition-all cursor-pointer ${
                  catalogOpen
                    ? 'bg-[#261A11] border-[#261A11] text-amber-100 shadow-[3px_3px_0_#261A11]'
                    : 'bg-[#FFFDF7] border-[#261A11] text-[#261A11] hover:bg-amber-50 shadow-[2px_2px_0_#261A11]'
                }`}
              >
                <span className="inline-flex items-center gap-2 text-xs font-black">
                  <BookOpen
                    className={`w-4 h-4 shrink-0 ${
                      catalogOpen ? 'text-amber-300' : 'text-amber-700'
                    }`}
                  />
                  <span>
                    {catalogOpen
                      ? 'Ocultar historias por capítulo y sección'
                      : 'Ver historias por capítulo y sección'}
                  </span>
                </span>
                <span className="inline-flex items-center gap-2 text-[11px] font-mono font-bold tabular-nums">
                  <span
                    className={`px-2 py-0.5 rounded-lg border ${
                      catalogOpen
                        ? 'bg-[#3B2A1E] border-amber-300/40 text-amber-200'
                        : 'bg-amber-100 border-amber-300 text-amber-900'
                    }`}
                  >
                    {completedIds.length}/{effectiveStories.length} hist. · {UNITS.length} unid.
                  </span>
                  {catalogOpen ? (
                    <ChevronUp className="w-4 h-4 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 shrink-0" />
                  )}
                </span>
              </button>

              {catalogOpen && (
              <div className="rounded-2xl border-[3px] border-[#261A11] bg-[#FFFDF7] p-4 sm:p-6 space-y-6 shadow-[3px_3px_0_#261A11]">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-bold text-stone-900">
                      Historias por capítulo y sección
                    </h2>
                    <p className="text-sm text-stone-600 mt-1">
                      Elige una unidad o sección para leer la historia ilustrada y resolver su reto.
                    </p>
                  </div>

                  {/* Filters, View Toggle & Accordion Controls */}
                  <div className="flex flex-wrap items-center gap-2.5">
                  <div className="inline-flex flex-wrap gap-1 p-1 bg-[#F3F1EC] rounded-xl border border-stone-200">
                    <button
                      type="button"
                      onClick={() => setUnitFilter('all')}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                        unitFilter === 'all' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600'
                      }`}
                    >
                      Todas
                    </button>
                    {UNITS.map((u) => (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => setUnitFilter(u.id)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                          unitFilter === u.id
                            ? 'bg-white text-stone-900 shadow-sm'
                            : 'text-stone-600'
                        }`}
                      >
                        U{u.number}
                      </button>
                    ))}
                  </div>

                  <div className="inline-flex flex-wrap gap-1 p-1 bg-[#F3F1EC] rounded-xl border border-stone-200">
                    <button
                      type="button"
                      onClick={() => setSectionFilter('all')}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                        sectionFilter === 'all'
                          ? 'bg-white text-stone-900 shadow-sm'
                          : 'text-stone-600'
                      }`}
                    >
                      Todas
                    </button>
                    {(Object.keys(SECTION_LABELS) as SectionId[]).map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => setSectionFilter(sec)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                          sectionFilter === sec
                            ? 'bg-white text-stone-900 shadow-sm'
                            : 'text-stone-600'
                        }`}
                      >
                        {SECTION_LABELS[sec]}
                      </button>
                    ))}
                  </div>

                  <div className="inline-flex gap-1 p-1 bg-[#F3F1EC] rounded-xl border border-stone-200">
                    <button
                      type="button"
                      onClick={() => setStoriesLayoutMode('glossary')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                        storiesLayoutMode === 'glossary'
                          ? 'bg-white text-stone-900 shadow-sm'
                          : 'text-stone-600'
                      }`}
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                      <span>Glosario (5 col.)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStoriesLayoutMode('calendar')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                        storiesLayoutMode === 'calendar'
                          ? 'bg-white text-stone-900 shadow-sm'
                          : 'text-stone-600'
                      }`}
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Calendario escolar</span>
                    </button>
                  </div>

                  {!storiesForceOpen && (
                    <button
                      type="button"
                      onClick={handleToggleAllStoryUnits}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-stone-200 bg-white text-stone-700 hover:border-amber-700 hover:text-stone-900 whitespace-nowrap cursor-pointer"
                    >
                      {allStoryUnitsOpen ? (
                        <>
                          <ChevronUp className="w-3.5 h-3.5" />
                          <span>Contraer todas</span>
                        </>
                      ) : (
                        <>
                          <ChevronDown className="w-3.5 h-3.5" />
                          <span>Expandir todas</span>
                        </>
                      )}
                    </button>
                  )}
                  </div>
                </div>

                <div className="space-y-8">
              {/* 4-Column Unit Overview Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {UNITS.map((unit) => {
                  const unitStories = effectiveStories.filter((s) => s.unitId === unit.id);
                  const unitDone = unitStories.filter((s) => completedIds.includes(s.id)).length;
                  const isActive = unitFilter === unit.id;
                  return (
                    <button
                      key={unit.id}
                      type="button"
                      onClick={() => {
                        setUnitFilter(isActive ? 'all' : unit.id);
                      }}
                      className={`text-left p-4 rounded-2xl border transition-colors ${
                        isActive
                          ? 'bg-amber-50 border-amber-700'
                          : 'bg-white border-stone-200 hover:border-stone-400'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs text-stone-500">
                        <span className="font-semibold text-amber-800">Unidad {unit.number}</span>
                        <span className="font-mono tabular-nums">{unit.pages}</span>
                      </div>
                      <h2 className="text-base font-bold text-stone-900 mt-1">{unit.title}</h2>
                      <p className="text-xs text-stone-600 mt-1.5 line-clamp-2 leading-relaxed">
                        {unit.description}
                      </p>
                      <div className="mt-3 pt-2.5 border-t border-stone-200/80 flex items-center justify-between text-xs">
                        <span className="font-mono text-stone-600 tabular-nums">
                          {unitDone}/{unitStories.length} historias
                        </span>
                        <span className="font-semibold text-stone-800">
                          {isActive ? 'Mostrando' : 'Explorar'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* 1 Row × 4 Columns Unit Row + Expandable Panels Below */}
              {(() => {
                const storyUnitEntries = visibleUnits
                  .map((unit) => {
                    const storiesInUnit = filteredStories.filter((s) => s.unitId === unit.id);
                    if (storiesInUnit.length === 0) return null;
                    const doneInUnit = storiesInUnit.filter((s) =>
                      completedIds.includes(s.id)
                    ).length;
                    const isOpen = storiesForceOpen || Boolean(openStoryUnits[unit.id]);
                    const coverSrc = storiesInUnit[0]?.coverImage;
                    const unitAccentBar =
                      unit.id === 'u3'
                        ? 'bg-amber-700'
                        : unit.id === 'u4'
                        ? 'bg-emerald-700'
                        : unit.id === 'u5'
                        ? 'bg-sky-700'
                        : 'bg-orange-700';
                    const unitAccentText =
                      unit.id === 'u3'
                        ? 'text-amber-800'
                        : unit.id === 'u4'
                        ? 'text-emerald-800'
                        : unit.id === 'u5'
                        ? 'text-sky-800'
                        : 'text-orange-800';
                    const unitTramo =
                      unit.id === 'u3'
                        ? 'Tramo 1 · Sem. 1–5'
                        : unit.id === 'u4'
                        ? 'Tramo 2 · Sem. 6–10'
                        : unit.id === 'u5'
                        ? 'Tramo 3 · Sem. 11–13'
                        : 'Tramo 4 · Sem. 14–18';
                    return {
                      unit,
                      storiesInUnit,
                      doneInUnit,
                      isOpen,
                      coverSrc,
                      unitAccentBar,
                      unitAccentText,
                      unitTramo,
                    };
                  })
                  .filter((x): x is NonNullable<typeof x> => x !== null);

                const isCalendar = storiesLayoutMode === 'calendar';
                const openEntries = storyUnitEntries.filter((e) => e.isOpen);

                return (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      {storyUnitEntries.map(
                        ({
                          unit,
                          storiesInUnit,
                          doneInUnit,
                          isOpen,
                          coverSrc,
                          unitAccentBar,
                          unitAccentText,
                          unitTramo,
                        }) => (
                          <button
                            key={unit.id}
                            type="button"
                            onClick={() => toggleStoryUnitOpen(unit.id)}
                            aria-expanded={isOpen}
                            className={`rounded-2xl border overflow-hidden text-left flex flex-col justify-between transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-700 ${
                              isOpen
                                ? 'bg-[#FAF7F0] border-amber-700 shadow-xs'
                                : 'bg-white border-stone-200 hover:bg-[#FAF9F6] hover:border-stone-300'
                            }`}
                          >
                            <div className={`h-1 w-full ${unitAccentBar}`} />
                            <div className="p-3.5 flex items-start gap-3 flex-1">
                              {coverSrc && (
                                <img
                                  src={coverSrc}
                                  alt={unit.title}
                                  referrerPolicy="no-referrer"
                                  className="w-12 h-9 rounded-lg object-cover border border-stone-200 shrink-0 mt-0.5"
                                />
                              )}
                              <div className="min-w-0 flex-1">
                                <div className={`text-[10px] font-bold ${unitAccentText}`}>
                                  {isCalendar ? unitTramo : `Capítulo ${unit.number}`} · {unit.pages}
                                </div>
                                <h3 className="text-xs sm:text-sm font-bold text-stone-900 leading-snug line-clamp-2 mt-0.5">
                                  Unidad {unit.number} · {unit.title}
                                </h3>
                              </div>
                            </div>
                            <div className="px-3.5 py-2.5 border-t border-stone-200/70 flex items-center justify-between gap-2 text-xs">
                              <span className="font-mono text-[11px] text-stone-600 tabular-nums">
                                {doneInUnit}/{storiesInUnit.length} temas
                              </span>
                              <span
                                className={`inline-flex items-center gap-1 font-semibold ${
                                  isOpen ? 'text-amber-800' : 'text-stone-700'
                                }`}
                              >
                                <span>{isOpen ? 'Ocultar' : 'Desplegar'}</span>
                                {isOpen ? (
                                  <ChevronUp className="w-3.5 h-3.5" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5" />
                                )}
                              </span>
                            </div>
                          </button>
                        )
                      )}
                    </div>

                    {openEntries.map(
                      ({
                        unit,
                        storiesInUnit,
                        doneInUnit,
                        unitAccentBar,
                        unitAccentText,
                        unitTramo,
                      }) => (
                        <div
                          key={`panel-${unit.id}`}
                          className="bg-white border border-stone-200 rounded-2xl overflow-hidden storybook-reveal"
                        >
                          <div className="px-4 sm:px-5 py-3 bg-[#FAF7F0] border-b border-stone-200 flex flex-wrap items-center justify-between gap-3">
                            <div className="min-w-0">
                              <div className={`text-[11px] font-bold ${unitAccentText}`}>
                                {isCalendar ? unitTramo : `Capítulo ${unit.number}`} · {unit.pages}
                              </div>
                              <h3 className="text-sm sm:text-base font-bold text-stone-900 truncate">
                                Unidad {unit.number} · {unit.title}
                              </h3>
                            </div>
                            <div className="flex items-center gap-2.5 shrink-0">
                              <span className="font-mono text-xs text-stone-600 tabular-nums">
                                {doneInUnit}/{storiesInUnit.length} temas
                              </span>
                              {CHAPTER_GALLERIES[unit.id] && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setGalleryModalState({ unitId: unit.id, storyId: null })
                                  }
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold rounded-lg border border-stone-300 bg-white text-stone-800 hover:border-amber-700 hover:text-amber-800 transition-colors whitespace-nowrap cursor-pointer"
                                >
                                  <Images className="w-3.5 h-3.5" />
                                  <span>
                                    Galería ({CHAPTER_GALLERIES[unit.id]!.allItems.length})
                                  </span>
                                </button>
                              )}
                              {!storiesForceOpen && (
                                <button
                                  type="button"
                                  onClick={() => toggleStoryUnitOpen(unit.id)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold rounded-lg border border-stone-200 bg-white text-stone-700 hover:border-amber-700 cursor-pointer"
                                >
                                  <span>Ocultar</span>
                                  <ChevronUp className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="p-4 sm:p-5 bg-[#FAF9F6]/60">
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                              {storiesInUnit.map((story) => {
                                const guide = CHARACTERS[story.leadCharacter];
                                const done = completedIds.includes(story.id);
                                const weekIdx = effectiveStories.findIndex(
                                  (s) => s.id === story.id
                                );
                                const weekNum = weekIdx >= 0 ? weekIdx + 1 : 1;
                                const galCount = getStoryGalleryCount(story.id);
                                const storyGame = TOPIC_GAMES.find((g) => g.storyId === story.id);
                                const bestGameAttempt = storyGame
                                  ? (activeStudent?.gameResults ?? [])
                                      .filter((r) => r.gameId === storyGame.id)
                                      .sort(
                                        (a, b) =>
                                          b.score / Math.max(1, b.total) -
                                          a.score / Math.max(1, a.total)
                                      )[0] ?? null
                                  : null;
                                const bestGamePct = bestGameAttempt
                                  ? Math.round(
                                      (bestGameAttempt.score / Math.max(1, bestGameAttempt.total)) *
                                        100
                                    )
                                  : 0;
                                const earnedFrags = activeStudent?.relicFragments?.[story.id] ?? [];
                                const relic = getRelicByStoryId(story.id);

                                return (
                                  <div key={story.id} className="flex flex-col gap-2">
                                    {/* Isolated guide row above the corresponding story and game cards */}
                                    <div className="flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-xl bg-white border border-stone-200/90 text-[10px]">
                                      <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
                                        <CharacterAvatar
                                          characterId={story.leadCharacter}
                                          size="sm"
                                        />
                                        <span className="truncate font-semibold text-stone-800">
                                          {guide.name}
                                        </span>
                                      </span>
                                      <span className="font-mono tabular-nums shrink-0 flex items-center gap-1">
                                        {done ? (
                                          <span className="text-emerald-700 font-bold">Leída</span>
                                        ) : (
                                          <span className="text-stone-500">
                                            {story.scenes.length} esc.
                                          </span>
                                        )}
                                        {storyGame && (
                                          <span
                                            className={
                                              bestGameAttempt
                                                ? 'text-emerald-800 font-bold'
                                                : 'text-stone-400 font-semibold'
                                            }
                                          >
                                            · {bestGameAttempt ? `${bestGamePct}%` : 'Pend.'}
                                          </span>
                                        )}
                                      </span>
                                    </div>

                                    <article
                                      className={`flex-1 bg-white border rounded-xl overflow-hidden flex flex-col justify-between transition-all hover:border-amber-700/70 ${
                                        done ? 'border-emerald-300' : 'border-stone-200'
                                      }`}
                                    >
                                      {isCalendar && (
                                        <div className={`h-1 w-full ${unitAccentBar}`} />
                                      )}
                                      <div>
                                        <button
                                          type="button"
                                          onClick={() => handleOpenStory(story)}
                                          className="w-full block relative aspect-[4/3] bg-[#FAF3E3] overflow-hidden border-b border-stone-100 cursor-pointer"
                                        >
                                          {story.coverImage && !failedCovers[story.id] ? (
                                            <img
                                              src={story.coverImage}
                                              alt={story.title}
                                              referrerPolicy="no-referrer"
                                              onError={() =>
                                                setFailedCovers((prev) => ({
                                                  ...prev,
                                                  [story.id]: true,
                                                }))
                                              }
                                              className="w-full h-full object-cover"
                                            />
                                          ) : (
                                            <SceneArtwork
                                              illustrationKey={story.coverKey}
                                              alt={story.title}
                                            />
                                          )}
                                          {done && (
                                            <CheckCircle2 className="w-4 h-4 text-emerald-700 bg-white rounded-full absolute top-1.5 right-1.5 shadow-xs" />
                                          )}
                                        </button>
                                        <div className="p-2.5 sm:p-3 space-y-1">
                                          <div className="flex items-center justify-between gap-1 text-[10px] font-mono text-stone-500 tabular-nums">
                                            <span className={`font-bold truncate ${unitAccentText}`}>
                                              {isCalendar ? `Sem. ${weekNum}` : story.sectionTitle}
                                            </span>
                                            <span className="shrink-0">{story.pages}</span>
                                          </div>
                                          <h4 className="text-xs font-bold text-stone-900 leading-snug line-clamp-2">
                                            {story.title}
                                          </h4>
                                          <p className="text-[11px] text-stone-500 line-clamp-2 leading-snug">
                                            {story.summary}
                                          </p>
                                        </div>
                                      </div>

                                      <div className="px-2.5 pb-2.5 pt-2 border-t border-stone-100">
                                        <div
                                          className={`grid gap-1.5 ${
                                            galCount > 0 ? 'grid-cols-2' : 'grid-cols-1'
                                          }`}
                                        >
                                          {galCount > 0 && (
                                            <button
                                              type="button"
                                              onClick={() =>
                                                setGalleryModalState({
                                                  unitId: story.unitId,
                                                  storyId: story.id,
                                                })
                                              }
                                              className="min-h-[30px] rounded-lg border border-stone-200 bg-[#FAF9F6] text-stone-700 text-[11px] font-semibold hover:border-amber-700 hover:text-amber-800 inline-flex items-center justify-center gap-1 cursor-pointer"
                                            >
                                              <Images className="w-3 h-3" />
                                              <span>{galCount}</span>
                                            </button>
                                          )}
                                          <button
                                            type="button"
                                            onClick={() => handleOpenStory(story)}
                                            className="min-h-[30px] rounded-lg bg-stone-900 text-white text-[11px] font-bold hover:bg-amber-700 transition-colors cursor-pointer"
                                          >
                                            {done ? 'Repasar' : 'Leer'}
                                          </button>
                                        </div>
                                      </div>
                                    </article>

                                    {storyGame && (
                                      <article
                                        className={`bg-white border rounded-xl overflow-hidden flex flex-col justify-between transition-all hover:border-amber-700/70 ${
                                          bestGameAttempt ? 'border-emerald-300' : 'border-stone-200'
                                        }`}
                                      >
                                        {isCalendar && (
                                          <div className={`h-1 w-full ${unitAccentBar}`} />
                                        )}
                                        <div className="p-2.5 sm:p-3 space-y-1">
                                          <div className="flex items-center justify-between gap-1 text-[10px] font-mono text-stone-500 tabular-nums">
                                            <span
                                              className={`inline-flex items-center gap-1 font-bold truncate ${unitAccentText}`}
                                            >
                                              <Gamepad2 className="w-3.5 h-3.5 shrink-0" />
                                              <span className="truncate">
                                                {isCalendar
                                                  ? `Sem. ${weekNum}`
                                                  : storyGame.mechanicLabel}
                                              </span>
                                            </span>
                                            <span className="shrink-0">25 preg.</span>
                                          </div>
                                          <h4 className="text-xs font-bold text-stone-900 leading-snug line-clamp-2">
                                            {storyGame.gameTitle}
                                          </h4>
                                          <p className="text-[11px] text-stone-500 line-clamp-1">
                                            {isCalendar ? storyGame.mechanicLabel : storyGame.title}
                                          </p>
                                          {relic && (
                                            <div className="pt-1 flex items-center gap-1.5">
                                              <RelicArtwork
                                                relic={relic}
                                                fragments={earnedFrags}
                                                size="sm"
                                              />
                                              <span className="text-[10px] font-mono text-stone-600 tabular-nums truncate">
                                                {Math.min(25, earnedFrags.length)}/25 frag.
                                              </span>
                                            </div>
                                          )}
                                        </div>

                                        <div className="px-2.5 pb-2.5 pt-2 border-t border-stone-100">
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setLaunchTopicGameId(storyGame.id);
                                              setStudentTab('games');
                                            }}
                                            className="w-full min-h-[30px] rounded-lg bg-stone-900 text-white text-[11px] font-bold hover:bg-amber-700 transition-colors inline-flex items-center justify-center gap-1 cursor-pointer"
                                          >
                                            <Play className="w-3 h-3" />
                                            <span>{bestGameAttempt ? 'Repetir' : 'Jugar'}</span>
                                          </button>
                                        </div>
                                      </article>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                );
              })()}
                </div>
              </div>
              )}
            </section>
          );
        })()}

        {studio.role === 'estudiante' && studentTab === 'atlas-timeline' && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
            <DeveloperTimelineMapTab
              stories={effectiveStories}
              onOpenStoryPreview={handleOpenStory}
            />
          </section>
        )}

        {studio.role === 'estudiante' && studentTab === 'games' && activeStudent && (
          <StudentGamesView
            games={studio.customGames}
            studentGameResults={activeStudent.gameResults}
            onRecordGameResult={handleRecordGameResult}
            relicFragments={activeStudent.relicFragments ?? {}}
            onUnlockFragment={handleUnlockRelicFragment}
            initialTopicGameId={launchTopicGameId}
            onClearInitialTopicGame={() => setLaunchTopicGameId(null)}
          />
        )}

        {studio.role === 'estudiante' && studentTab === 'assessments' && activeStudent && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <StudentAssessmentsView
              student={activeStudent}
              quizzes={assessments.quizzes}
              arcsItems={assessments.arcsItems}
              quizSubmissions={assessments.quizSubmissions}
              arcsSubmissions={assessments.arcsSubmissions}
              onSubmitQuiz={handleSubmitQuiz}
              onSubmitArcs={handleSubmitArcs}
              initialQuizId={assessmentTargetQuizId}
              initialUnitFilter={assessmentTargetUnit}
              onClearInitialTarget={() => {
                setAssessmentTargetQuizId(null);
                setAssessmentTargetUnit('all');
              }}
            />
          </section>
        )}

        {studio.role === 'estudiante' && studentTab === 'characters' && (
          <CharactersGlossaryView
            stories={effectiveStories}
            conceptImageOverrides={conceptImageOverrides}
            glossaryImageOverrides={glossaryImageOverrides}
            sceneVideoOverrides={sceneVideoOverrides}
          />
        )}

        {studio.role === 'estudiante' && studentTab === 'progress' && activeStudent && (
          <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-amber-800">
                  Recorrido de {activeStudent.name} · {activeStudent.parallel}
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 mt-1">
                  Mi progreso e histórico en Estudios Sociales 5.º EGB
                </h2>
              </div>
              {completedIds.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    appendHistoryForActiveStudent((st) => ({
                      ...st,
                      completedStoryIds: [],
                    }))
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-stone-600 hover:text-stone-900 border border-stone-200 rounded-lg bg-white"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reiniciar historias</span>
                </button>
              )}
            </div>

            {/* Personal Indicators */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-1">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span>Historias completadas</span>
                  <BookOpen className="w-4 h-4 text-emerald-700" />
                </div>
                <div className="text-2xl font-bold font-mono text-stone-900 tabular-nums">
                  {completedIds.length} / {effectiveStories.length}
                </div>
                <div className="w-full h-2 bg-stone-100 rounded-full overflow-hidden mt-2">
                  <div
                    className="h-full bg-emerald-700 rounded-full transition-all"
                    style={{
                      width: `${Math.round((completedIds.length / effectiveStories.length) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-1">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span>Precisión en cuestionarios</span>
                  <Award className="w-4 h-4 text-amber-700" />
                </div>
                <div className="text-2xl font-bold font-mono text-stone-900 tabular-nums">
                  {studentQuizAcc !== null ? `${studentQuizAcc}%` : '—'}
                </div>
                <div className="text-xs text-stone-500">
                  {activeStudent.quizAttempts.length} respuestas registradas
                </div>
              </div>

              <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-1">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span>Juegos superados</span>
                  <Gamepad2 className="w-4 h-4 text-amber-800" />
                </div>
                <div className="text-2xl font-bold font-mono text-stone-900 tabular-nums">
                  {activeStudent.gameResults.length}
                </div>
                <div className="text-xs text-stone-500">
                  {studentGameAcc !== null
                    ? `Promedio: ${studentGameAcc}%`
                    : 'Prueba los retos en Juegos'}
                </div>
              </div>

              <div className="bg-gradient-to-br from-amber-50 to-white border border-amber-200 rounded-2xl p-5 space-y-1">
                <div className="flex items-center justify-between text-xs text-amber-900 font-semibold">
                  <span>Reliquias unidas</span>
                  <Trophy className="w-4 h-4 text-amber-700" />
                </div>
                <div className="text-2xl font-bold font-mono text-stone-900 tabular-nums">
                  {(activeStudent.unlockedRelics ?? []).length} / {CHAPTER_RELICS.length}
                </div>
                <div className="text-xs text-amber-900/80 tabular-nums">
                  {Object.values(activeStudent.relicFragments ?? {}).reduce(
                    (s, arr) => s + Math.min(FRAGMENTS_PER_RELIC, arr.length),
                    0
                  )}{' '}
                  / {TOTAL_FRAGMENTS_ALL_CHAPTERS} fragmentos reunidos
                </div>
              </div>
            </div>

            {/* Colección de Reliquias del Ecuador con murales por unidad y mural integrado */}
            <RelicMuralGallery
              key={progressFocusTarget ? `${progressFocusTarget.storyId}-${progressFocusTarget.nonce}` : 'default'}
              relicFragments={activeStudent.relicFragments ?? {}}
              unlockedRelics={activeStudent.unlockedRelics ?? []}
              initialUnitFilter={progressFocusTarget?.unitId}
              highlightStoryId={progressFocusTarget?.storyId}
              onPlayStoryGame={(gameId) => {
                setLaunchTopicGameId(gameId);
                setStudentTab('games');
              }}
            />

            {/* Medidores de resultado y mejora, insignias, encuesta rápida y fichas de estudio */}
            <StudentProgressExtras
              student={activeStudent}
              stories={effectiveStories}
              onSubmitSurvey={handleSubmitSurvey}
              onSaveStudySheet={handleSaveStudySheet}
              onDeleteStudySheet={handleDeleteStudySheet}
              onOpenStory={(st) => handleOpenStory(st)}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {UNITS.map((unit) => {
                const stories = effectiveStories.filter((s) => s.unitId === unit.id);
                const doneCount = stories.filter((s) => completedIds.includes(s.id)).length;
                return (
                  <div
                    key={unit.id}
                    className="bg-white border border-stone-200 rounded-2xl p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-bold text-stone-900">
                        Unidad {unit.number}: {unit.title}
                      </h3>
                      <span className="font-mono text-xs text-stone-600 tabular-nums">
                        {doneCount}/{stories.length}
                      </span>
                    </div>
                    <ul className="space-y-2">
                      {stories.map((st) => {
                        const done = completedIds.includes(st.id);
                        return (
                          <li
                            key={st.id}
                            className="flex items-center justify-between gap-2 text-xs py-1.5 border-b border-stone-100 last:border-0"
                          >
                            <span className="flex items-center gap-2 text-stone-700 truncate">
                              {done ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                              ) : (
                                <BookOpen className="w-4 h-4 text-stone-400 shrink-0" />
                              )}
                              <span className="truncate">{st.title}</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => handleOpenStory(st)}
                              className="font-semibold text-amber-800 hover:underline whitespace-nowrap shrink-0"
                            >
                              {done ? 'Repasar' : 'Leer'}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>

            {/* Personal Progress Timeline */}
            <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-amber-800" />
                  <h3 className="text-base font-bold text-stone-900">
                    Mi histórico de avance reciente
                  </h3>
                </div>
                <span className="font-mono text-xs text-stone-500 tabular-nums">
                  {activeStudent.history.length} registros
                </span>
              </div>
              {activeStudent.history.length > 0 ? (
                <ul className="divide-y divide-stone-100">
                  {sortHistoryNewestFirst(activeStudent.history)
                    .slice(0, 8)
                    .map((ev) => (
                      <li key={ev.id} className="py-2.5 flex items-center justify-between gap-4 text-xs">
                        <div className="min-w-0">
                          <div className="font-semibold text-stone-900 truncate">{ev.title}</div>
                          <div className="text-stone-500 truncate">{ev.detail}</div>
                        </div>
                        <div className="text-right shrink-0 font-mono text-stone-500 tabular-nums">
                          {typeof ev.scorePercent === 'number' && (
                            <span className="font-bold text-emerald-800 mr-2">
                              {ev.scorePercent}%
                            </span>
                          )}
                          <span>
                            {new Date(ev.timestamp).toLocaleDateString('es-EC', {
                              day: '2-digit',
                              month: 'short',
                            })}
                          </span>
                        </div>
                      </li>
                    ))}
                </ul>
              ) : (
                <p className="text-xs text-stone-500">
                  Empieza a leer una historia o juega un reto para ver tu línea de avance.
                </p>
              )}
            </div>

            <div className="bg-[#F3F1EC] border border-stone-200 rounded-2xl p-6 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold text-stone-900">
                    Descargar material completo para estudio y edición
                  </h3>
                  <p className="text-xs text-stone-600 mt-1">
                    Descarga un único archivo .zip con todas las ilustraciones .jpg generadas o el
                    guion en Markdown con las 90 narraciones por escena.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={handleDownloadImagesZip}
                    disabled={zipProgress !== null}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-stone-900 text-white hover:bg-amber-700 disabled:opacity-60 transition-colors whitespace-nowrap"
                  >
                    <Download className="w-4 h-4" />
                    <span>
                      {zipProgress
                        ? zipProgress.phase === 'packaging'
                          ? 'Empaquetando .zip...'
                          : `Cargando ${zipProgress.done}/${zipProgress.total}...`
                        : 'Imágenes (.zip)'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadTextFile(
                        'narracion-escenas-relatos-ecuador.md',
                        buildUpdatedMarkdownScript(effectiveStories),
                        'text/markdown;charset=utf-8'
                      )
                    }
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl border border-stone-300 bg-white text-stone-800 hover:border-amber-700 hover:text-amber-800 transition-colors whitespace-nowrap"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Narraciones (.md)</span>
                  </button>
                </div>
              </div>
              {zipError && <p className="text-xs font-medium text-red-700">{zipError}</p>}
            </div>
          </section>
        )}

        {/* === TEACHER ROLE === */}
        {studio.role === 'profesor' && (
          <TeacherDashboardView
            activeTab={teacherTab}
            onChangeTab={setTeacherTab}
            students={studio.students}
            stories={effectiveStories}
            games={studio.customGames}
            activeStudentId={studio.activeStudentId}
            onSelectActiveStudent={(studentId) => {
              setStudio((prev) => ({ ...prev, activeStudentId: studentId }));
            }}
            onAddStudent={handleAddStudent}
            onOpenStory={handleOpenStory}
            conceptImageOverrides={conceptImageOverrides}
            glossaryImageOverrides={glossaryImageOverrides}
            sceneVideoOverrides={sceneVideoOverrides}
            quizzes={assessments.quizzes}
            arcsItems={assessments.arcsItems}
            quizSubmissions={assessments.quizSubmissions}
            arcsSubmissions={assessments.arcsSubmissions}
            observations={assessments.observations}
            ludicSessions={assessments.ludicSessions}
            onSaveQuiz={handleSaveQuiz}
            onDeleteQuiz={handleDeleteQuiz}
            onSaveArcsItems={handleSaveArcsItems}
            onResetAssessments={handleResetAssessments}
            onSaveObservation={handleSaveObservation}
            onDeleteObservation={handleDeleteObservation}
            onSaveLudicSession={handleSaveLudicSession}
            onDeleteLudicSession={handleDeleteLudicSession}
          />
        )}

        {/* === DEVELOPER ROLE === */}
        {studio.role === 'desarrollador' &&
          (!isDevAuthenticated ? (
            <DeveloperLoginGate
              onSuccess={() => setIsDevAuthenticated(true)}
              onCancel={() => {
                setRole('estudiante');
                setStudentTab('atlas');
              }}
            />
          ) : (
            <DeveloperStudioView
              activeTab={developerTab}
              onChangeTab={setDeveloperTab}
              baseStories={ALL_STORIES}
              effectiveStories={effectiveStories}
              storyOverrides={studio.storyOverrides}
              onSaveStoryOverride={handleSaveStoryOverride}
              onResetStoryOverride={handleResetStoryOverride}
              glossaryImageOverrides={glossaryImageOverrides}
              onSaveGlossaryImage={handleSaveGlossaryImage}
              onResetGlossaryImage={handleResetGlossaryImage}
              sceneVideoOverrides={sceneVideoOverrides}
              onSaveSceneVideoOverride={handleSaveSceneVideoOverride}
              onResetSceneVideoOverride={handleResetSceneVideoOverride}
              games={studio.customGames}
              onSaveGame={handleSaveGame}
              onDeleteGame={handleDeleteGame}
              onOpenStoryPreview={handleOpenStory}
              onDownloadZip={handleDownloadImagesZip}
              zipProgress={zipProgress}
              onExportStudioJson={handleExportStudioJson}
              onImportStudioJson={handleImportStudioJson}
              onLogout={() => {
                setIsDevAuthenticated(false);
                setDeveloperTab('overview');
              }}
              studentsCount={studio.students.length}
              quizzesCount={assessments.quizzes.length}
              quizSubmissionsCount={assessments.quizSubmissions.length}
              arcsSubmissionsCount={assessments.arcsSubmissions.length}
            />
          ))}
      </main>

      <footer className="border-t border-stone-200 bg-white py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <span>
            Relatos del Ecuador · Basado en el Texto de Estudios Sociales 5.º EGB (Unidades 3, 4,
            5 y 6)
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handleDownloadImagesZip}
              disabled={zipProgress !== null}
              className="inline-flex items-center gap-1.5 font-semibold text-stone-700 hover:text-amber-800 disabled:opacity-60 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>
                {zipProgress
                  ? zipProgress.phase === 'packaging'
                    ? 'Empaquetando .zip...'
                    : `Cargando ${zipProgress.done}/${zipProgress.total}...`
                  : 'Descargar imágenes (.zip)'}
              </span>
            </button>
            <button
              type="button"
              onClick={() =>
                downloadTextFile(
                  'narracion-escenas-relatos-ecuador.md',
                  buildUpdatedMarkdownScript(effectiveStories),
                  'text/markdown;charset=utf-8'
                )
              }
              className="inline-flex items-center gap-1.5 font-semibold text-stone-700 hover:text-amber-800 transition-colors"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Descargar narraciones (.md)</span>
            </button>
          </div>
        </div>
      </footer>

      {galleryModalState && CHAPTER_GALLERIES[galleryModalState.unitId] && (
        <ChapterGalleryModal
          config={CHAPTER_GALLERIES[galleryModalState.unitId]!}
          initialStoryId={galleryModalState.storyId}
          stories={effectiveStories}
          conceptImageOverrides={conceptImageOverrides}
          glossaryImageOverrides={glossaryImageOverrides}
          sceneVideoOverrides={sceneVideoOverrides}
          onClose={() => setGalleryModalState(null)}
          onOpenStory={(storyId) => {
            const found = effectiveStories.find((s) => s.id === storyId);
            if (found) handleOpenStory(found);
          }}
        />
      )}
    </div>
  );
}
