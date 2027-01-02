import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '../lib/firebase';
import {
  CustomGame,
  SceneVideoOverride,
  StoryOverride,
  StudentProfile,
  StudioState,
} from '../types/studio';
import {
  AcademicQuiz,
  ArcsItem,
  ArcsSubmission,
  AssessmentState,
  LudicSessionRecord,
  ObservationRecord,
  QuizSubmission,
} from '../types/assessments';
import { useFirebase } from '../components/FirebaseProvider';
import { pushLocalTimelineMapToCloud } from './sectionCollectionsSync';

const ID_RE = /^[a-zA-Z0-9_-]+$/;
const MAX_INLINE_STR = 50_000;

function toSafeId(raw: string, fallbackPrefix = 'item'): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').replace(/-+/g, '-').slice(0, 120);
  if (cleaned && ID_RE.test(cleaned)) return cleaned;
  return `${fallbackPrefix}-${Date.now()}`;
}

function clampStr(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.slice(0, maxLen);
}

function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value && typeof value === 'object' && !(value instanceof Timestamp)) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v === undefined) continue;
      if (typeof v === 'string' && v.startsWith('data:') && v.length > MAX_INLINE_STR) continue;
      out[k] = stripUndefinedDeep(v);
    }
    return out as T;
  }
  return value;
}

function stableJson(val: unknown): string {
  try {
    return JSON.stringify(stripUndefinedDeep(val));
  } catch {
    return '';
  }
}

function buildStudentPayload(student: StudentProfile, ownerUid: string) {
  const id = toSafeId(student.id, 'est');
  const payload: Record<string, unknown> = {
    id,
    ownerUid,
    name: clampStr(student.name || 'Estudiante', 120) || 'Estudiante',
    parallel: clampStr(student.parallel || '5.° EGB', 40) || '5.° EGB',
    avatarCharacter: clampStr(student.avatarCharacter || 'inti', 60) || 'inti',
    completedStoryIds: (student.completedStoryIds ?? []).slice(0, 200).map((s) => clampStr(s, 128)),
    scenesReadIds: (student.scenesReadIds ?? []).slice(0, 500).map((s) => clampStr(s, 160)),
    quizAttempts: stripUndefinedDeep((student.quizAttempts ?? []).slice(-500)),
    gameResults: stripUndefinedDeep((student.gameResults ?? []).slice(-500)),
    history: stripUndefinedDeep((student.history ?? []).slice(-500)),
    lastActiveAt: clampStr(student.lastActiveAt || new Date().toISOString(), 64),
  };
  if (student.schedule) payload.schedule = clampStr(student.schedule, 40);
  if (student.relicFragments) payload.relicFragments = stripUndefinedDeep(student.relicFragments);
  if (student.unlockedRelics) {
    payload.unlockedRelics = student.unlockedRelics.slice(0, 100).map((s) => clampStr(s, 128));
  }
  if (student.surveys) payload.surveys = stripUndefinedDeep(student.surveys.slice(-100));
  if (student.studySheets) payload.studySheets = stripUndefinedDeep(student.studySheets.slice(-100));
  return payload;
}

function buildStoryOverridePayload(storyId: string, ov: StoryOverride, authorUid: string) {
  const id = toSafeId(storyId, 'story');
  const payload: Record<string, unknown> = {
    id,
    authorUid,
    published: true,
  };
  if (ov.title !== undefined) payload.title = clampStr(ov.title, 200);
  if (ov.subtitle !== undefined) payload.subtitle = clampStr(ov.subtitle, 300);
  if (ov.summary !== undefined) payload.summary = clampStr(ov.summary, 1000);
  if (ov.coverImage !== undefined && !(ov.coverImage.startsWith('data:') && ov.coverImage.length > 500)) {
    payload.coverImage = clampStr(ov.coverImage, 500);
  }
  if (ov.scenes) payload.scenes = stripUndefinedDeep(ov.scenes);
  return payload;
}

function buildCustomGamePayload(game: CustomGame, authorUid: string) {
  const id = toSafeId(game.id, 'game');
  const payload: Record<string, unknown> = {
    id,
    authorUid,
    published: true,
    title: clampStr(game.title || 'Juego', 200) || 'Juego',
    description: clampStr(game.description || '', 1000),
    kind: game.kind,
    unitId: game.unitId,
    guideCharacter: clampStr(game.guideCharacter || 'inti', 60) || 'inti',
    createdBy: game.createdBy,
  };
  if (game.triviaItems) payload.triviaItems = stripUndefinedDeep(game.triviaItems.slice(0, 50));
  if (game.matchPairs) payload.matchPairs = stripUndefinedDeep(game.matchPairs.slice(0, 50));
  if (game.sequenceSteps) payload.sequenceSteps = stripUndefinedDeep(game.sequenceSteps.slice(0, 50));
  return payload;
}

function buildContentSettingPayload(
  settingId: 'glossary_images' | 'scene_videos',
  entries: Record<string, unknown>,
  authorUid: string
) {
  return {
    id: settingId,
    authorUid,
    published: true,
    entries: stripUndefinedDeep(entries),
  };
}

function buildQuizPayload(quiz: AcademicQuiz, authorUid: string) {
  const id = toSafeId(quiz.id, 'quiz');
  const payload: Record<string, unknown> = {
    id,
    authorUid,
    published: true,
    title: clampStr(quiz.title || 'Cuestionario', 200) || 'Cuestionario',
    subtitle: clampStr(quiz.subtitle || '', 300),
    description: clampStr(quiz.description || '', 1500),
    category: quiz.category,
    unitId: quiz.unitId,
    active: Boolean(quiz.active),
    questions: stripUndefinedDeep((quiz.questions ?? []).slice(0, 60)),
  };
  if (quiz.sourceRef) payload.sourceRef = clampStr(quiz.sourceRef, 200);
  return payload;
}

function buildArcsItemPayload(item: ArcsItem, authorUid: string) {
  const id = toSafeId(item.id, 'arcs');
  return {
    id,
    authorUid,
    published: true,
    number: Math.max(1, Math.min(100, Number(item.number) || 1)),
    dimension: item.dimension,
    prompt: clampStr(item.prompt || 'Ítem', 500) || 'Ítem',
    active: Boolean(item.active),
  };
}

function buildQuizSubmissionPayload(sub: QuizSubmission, ownerUid: string) {
  const id = toSafeId(sub.id, 'qsub');
  const payload: Record<string, unknown> = {
    id,
    ownerUid,
    quizId: toSafeId(sub.quizId, 'quiz'),
    quizTitle: clampStr(sub.quizTitle || 'Cuestionario', 200) || 'Cuestionario',
    category: sub.category,
    unitId: sub.unitId,
    studentId: toSafeId(sub.studentId, 'est'),
    studentName: clampStr(sub.studentName || 'Estudiante', 120) || 'Estudiante',
    parallel: clampStr(sub.parallel || '5.° EGB', 40) || '5.° EGB',
    score: Math.max(0, Math.min(200, Number(sub.score) || 0)),
    total: Math.max(1, Math.min(200, Number(sub.total) || 1)),
    grade10: Math.max(0, Math.min(10, Number(sub.grade10) || 0)),
    level: sub.level,
    ejeScores: stripUndefinedDeep(sub.ejeScores),
    answers: stripUndefinedDeep((sub.answers ?? []).slice(0, 200)),
    completedAt: clampStr(sub.completedAt || new Date().toISOString(), 64),
  };
  if (typeof sub.durationSec === 'number' && Number.isFinite(sub.durationSec)) {
    payload.durationSec = Math.max(0, Math.min(86400, sub.durationSec));
  }
  return payload;
}

function buildArcsSubmissionPayload(sub: ArcsSubmission, ownerUid: string) {
  const id = toSafeId(sub.id, 'asub');
  return {
    id,
    ownerUid,
    studentId: toSafeId(sub.studentId, 'est'),
    studentName: clampStr(sub.studentName || 'Estudiante', 120) || 'Estudiante',
    parallel: clampStr(sub.parallel || '5.° EGB', 40) || '5.° EGB',
    phase: sub.phase,
    unitId: sub.unitId,
    responses: stripUndefinedDeep(sub.responses),
    dimensionTotals: stripUndefinedDeep(sub.dimensionTotals),
    dimensionAvgs: stripUndefinedDeep(sub.dimensionAvgs),
    totalScore: Math.max(0, Math.min(300, Number(sub.totalScore) || 0)),
    maxScore: Math.max(1, Math.min(300, Number(sub.maxScore) || 1)),
    globalAvg: Math.max(0, Math.min(5, Number(sub.globalAvg) || 0)),
    completedAt: clampStr(sub.completedAt || new Date().toISOString(), 64),
  };
}

function buildObservationPayload(obs: ObservationRecord, authorUid: string) {
  const id = toSafeId(obs.id, 'obs');
  return {
    id,
    authorUid,
    teacherName: clampStr(obs.teacherName || 'Docente', 120) || 'Docente',
    dateWeek: clampStr(obs.dateWeek || 'Semana 1', 80) || 'Semana 1',
    activityTitle: clampStr(obs.activityTitle || 'Sesión', 200) || 'Sesión',
    platformUsed: clampStr(obs.platformUsed || 'Relatos del Ecuador', 120) || 'Relatos del Ecuador',
    studentsPresent: Math.max(0, Math.min(500, Number(obs.studentsPresent) || 0)),
    durationMin: Math.max(0, Math.min(600, Number(obs.durationMin) || 0)),
    indicators: stripUndefinedDeep((obs.indicators ?? []).slice(0, 50)),
    disruptiveCount: Math.max(0, Math.min(500, Number(obs.disruptiveCount) || 0)),
    technicalIncidents: clampStr(obs.technicalIncidents || '', 1000),
    usedOfflineContingency: Boolean(obs.usedOfflineContingency),
    generalNotes: clampStr(obs.generalNotes || '', 2000),
  };
}

function buildLudicSessionPayload(rec: LudicSessionRecord, authorUid: string) {
  const id = toSafeId(rec.id, 'ludic');
  return {
    id,
    authorUid,
    activityTitle: clampStr(rec.activityTitle || 'Actividad', 200) || 'Actividad',
    weekDate: clampStr(rec.weekDate || 'Semana 1', 80) || 'Semana 1',
    dcd: clampStr(rec.dcd || '', 500),
    platformUrl: clampStr(rec.platformUrl || '', 300),
    durationMin: Math.max(0, Math.min(600, Number(rec.durationMin) || 0)),
    phaseExperience: clampStr(rec.phaseExperience || '', 1000),
    phaseReflection: clampStr(rec.phaseReflection || '', 1000),
    phaseConceptualization: clampStr(rec.phaseConceptualization || '', 1000),
    phaseApplication: clampStr(rec.phaseApplication || '', 1000),
    mediation: clampStr(rec.mediation || '', 1000),
    offlineContingency: clampStr(rec.offlineContingency || '', 1000),
    firstAttemptHitsPct: clampStr(rec.firstAttemptHitsPct || '', 40),
    avgAttempts: clampStr(rec.avgAttempts || '', 40),
    avgResponseSec: clampStr(rec.avgResponseSec || '', 40),
    hardestConceptFeedback: clampStr(rec.hardestConceptFeedback || '', 1000),
    visualEvidenceRef: clampStr(rec.visualEvidenceRef || '', 500),
    studentsAchieved: Math.max(0, Math.min(500, Number(rec.studentsAchieved) || 0)),
    improvements: clampStr(rec.improvements || '', 1000),
  };
}

function fromStudentDoc(data: Record<string, unknown>): StudentProfile {
  return {
    id: String(data.id ?? ''),
    name: String(data.name ?? 'Estudiante'),
    parallel: String(data.parallel ?? '5.° EGB'),
    schedule: typeof data.schedule === 'string' ? data.schedule : undefined,
    avatarCharacter: String(data.avatarCharacter ?? 'inti') as StudentProfile['avatarCharacter'],
    completedStoryIds: Array.isArray(data.completedStoryIds) ? (data.completedStoryIds as string[]) : [],
    scenesReadIds: Array.isArray(data.scenesReadIds) ? (data.scenesReadIds as string[]) : [],
    quizAttempts: Array.isArray(data.quizAttempts) ? (data.quizAttempts as StudentProfile['quizAttempts']) : [],
    gameResults: Array.isArray(data.gameResults) ? (data.gameResults as StudentProfile['gameResults']) : [],
    history: Array.isArray(data.history) ? (data.history as StudentProfile['history']) : [],
    relicFragments: (data.relicFragments as StudentProfile['relicFragments']) ?? {},
    unlockedRelics: Array.isArray(data.unlockedRelics) ? (data.unlockedRelics as string[]) : [],
    surveys: Array.isArray(data.surveys) ? (data.surveys as StudentProfile['surveys']) : [],
    studySheets: Array.isArray(data.studySheets) ? (data.studySheets as StudentProfile['studySheets']) : [],
    lastActiveAt: String(data.lastActiveAt ?? new Date().toISOString()),
  };
}

async function upsertDoc(
  colName: string,
  docId: string,
  payload: Record<string, unknown>,
  knownIds: Set<string>,
  ownerMap: Map<string, string>,
  immutableOwnerKey?: 'ownerUid' | 'authorUid'
) {
  const ref = doc(db, colName, docId);
  try {
    if (knownIds.has(docId)) {
      const updatePayload: Record<string, unknown> = {
        ...payload,
        updatedAt: serverTimestamp(),
      };
      delete updatePayload.id;
      if (immutableOwnerKey) delete updatePayload[immutableOwnerKey];
      await updateDoc(ref, updatePayload);
    } else {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      knownIds.add(docId);
      if (immutableOwnerKey && typeof payload[immutableOwnerKey] === 'string') {
        ownerMap.set(docId, payload[immutableOwnerKey] as string);
      }
    }
  } catch (err) {
    handleFirestoreError(err, knownIds.has(docId) ? OperationType.UPDATE : OperationType.CREATE, `${colName}/${docId}`);
  }
}

export interface UseFirestoreSyncOptions {
  studio: StudioState;
  assessments: AssessmentState;
  setStudio: React.Dispatch<React.SetStateAction<StudioState>>;
  setAssessments: React.Dispatch<React.SetStateAction<AssessmentState>>;
}

export interface UseFirestoreSyncResult {
  isCloudConnected: boolean;
  isSyncing: boolean;
  lastSyncedAt: string | null;
  syncError: string | null;
  pushAllLocalToCloud: () => Promise<void>;
}

export function useFirestoreSync({
  studio,
  assessments,
  setStudio,
  setAssessments,
}: UseFirestoreSyncOptions): UseFirestoreSyncResult {
  const { authReady, user, isAdmin } = useFirebase();
  const uid = user?.uid ?? null;
  const emailVerified = user?.emailVerified === true;
  const canSync = authReady && Boolean(uid) && emailVerified;

  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  // Track snapshots per collection so remote updates never echo back
  const snapshotJsonRef = useRef<Record<string, Map<string, string>>>({});
  const knownIdsRef = useRef<Record<string, Set<string>>>({});
  const ownerMapRef = useRef<Record<string, Map<string, string>>>({});
  const hydratedColsRef = useRef<Set<string>>(new Set());
  const remoteLockRef = useRef(0);
  const studioRef = useRef(studio);
  const assessmentsRef = useRef(assessments);
  studioRef.current = studio;
  assessmentsRef.current = assessments;

  const ensureColMaps = (col: string) => {
    if (!snapshotJsonRef.current[col]) snapshotJsonRef.current[col] = new Map();
    if (!knownIdsRef.current[col]) knownIdsRef.current[col] = new Set();
    if (!ownerMapRef.current[col]) ownerMapRef.current[col] = new Map();
    return {
      jsonMap: snapshotJsonRef.current[col],
      knownIds: knownIdsRef.current[col],
      ownerMap: ownerMapRef.current[col],
    };
  };

  const resetSyncCaches = () => {
    snapshotJsonRef.current = {};
    knownIdsRef.current = {};
    ownerMapRef.current = {};
    hydratedColsRef.current.clear();
  };

  // Subscribe to real-time Firestore collections when authenticated & email verified
  useEffect(() => {
    if (!canSync || !uid) {
      resetSyncCaches();
      setLastSyncedAt(null);
      return;
    }

    resetSyncCaches();
    const unsubs: Array<() => void> = [];

    const markSynced = () => setLastSyncedAt(new Date().toISOString());

    const bindCollection = <T extends Record<string, unknown>>(
      colName: string,
      q: ReturnType<typeof query>,
      onItems: (items: Array<{ id: string; data: T }>) => void
    ) => {
      const { jsonMap, knownIds, ownerMap } = ensureColMaps(colName);
      const unsub = onSnapshot(
        q,
        (snap) => {
          const items: Array<{ id: string; data: T }> = [];
          knownIds.clear();
          jsonMap.clear();
          snap.forEach((docSnap) => {
            const raw = docSnap.data() as T;
            knownIds.add(docSnap.id);
            const ownerVal = (raw.ownerUid ?? raw.authorUid) as string | undefined;
            if (typeof ownerVal === 'string') ownerMap.set(docSnap.id, ownerVal);
            // Strip Firestore timestamps before caching comparable content signature
            const copy: Record<string, unknown> = { ...raw };
            delete copy.createdAt;
            delete copy.updatedAt;
            jsonMap.set(docSnap.id, stableJson(copy));
            items.push({ id: docSnap.id, data: raw });
          });
          hydratedColsRef.current.add(colName);
          if (items.length > 0 || hydratedColsRef.current.has(colName)) {
            remoteLockRef.current += 1;
            onItems(items);
            window.setTimeout(() => {
              remoteLockRef.current = Math.max(0, remoteLockRef.current - 1);
            }, 0);
          }
          markSynced();
        },
        (error) => {
          setSyncError('Sin permisos para sincronizar una colección.');
          handleFirestoreError(error, OperationType.LIST, colName);
        }
      );
      unsubs.push(unsub);
    };

    // 1. Students (admin sees all; user sees own)
    bindCollection<Record<string, unknown>>(
      'students',
      isAdmin
        ? query(collection(db, 'students'), limit(150))
        : query(collection(db, 'students'), where('ownerUid', '==', uid), limit(30)),
      (items) => {
        if (items.length === 0) return;
        const students = items.map(({ data }) => fromStudentDoc(data));
        students.sort((a, b) => a.name.localeCompare(b.name, 'es'));
        setStudio((prev) => ({
          ...prev,
          students,
          activeStudentId: students.some((s) => s.id === prev.activeStudentId)
            ? prev.activeStudentId
            : students[0].id,
        }));
      }
    );

    // 2. Story overrides
    bindCollection<Record<string, unknown>>(
      'storyOverrides',
      isAdmin
        ? query(collection(db, 'storyOverrides'), limit(100))
        : query(collection(db, 'storyOverrides'), where('published', '==', true), limit(100)),
      (items) => {
        if (items.length === 0) return;
        const next: Record<string, StoryOverride> = {};
        for (const { id, data } of items) {
          next[id] = {
            title: typeof data.title === 'string' ? data.title : undefined,
            subtitle: typeof data.subtitle === 'string' ? data.subtitle : undefined,
            summary: typeof data.summary === 'string' ? data.summary : undefined,
            coverImage: typeof data.coverImage === 'string' ? data.coverImage : undefined,
            scenes: (data.scenes as StoryOverride['scenes']) ?? undefined,
            updatedAt: new Date().toISOString(),
          };
        }
        setStudio((prev) => ({ ...prev, storyOverrides: next }));
      }
    );

    // 3. Custom games
    bindCollection<Record<string, unknown>>(
      'customGames',
      isAdmin
        ? query(collection(db, 'customGames'), limit(100))
        : query(collection(db, 'customGames'), where('published', '==', true), limit(100)),
      (items) => {
        if (items.length === 0) return;
        const next: CustomGame[] = items.map(({ data }) => ({
          id: String(data.id),
          title: String(data.title ?? ''),
          description: String(data.description ?? ''),
          kind: data.kind as CustomGame['kind'],
          unitId: data.unitId as CustomGame['unitId'],
          guideCharacter: String(data.guideCharacter ?? 'inti') as CustomGame['guideCharacter'],
          createdBy: (data.createdBy as CustomGame['createdBy']) ?? 'profesor',
          updatedAt: new Date().toISOString(),
          triviaItems: data.triviaItems as CustomGame['triviaItems'],
          matchPairs: data.matchPairs as CustomGame['matchPairs'],
          sequenceSteps: data.sequenceSteps as CustomGame['sequenceSteps'],
        }));
        setStudio((prev) => ({ ...prev, customGames: next }));
      }
    );

    // 4. Content settings (glossary image URLs + scene video overrides)
    bindCollection<Record<string, unknown>>(
      'contentSettings',
      isAdmin
        ? query(collection(db, 'contentSettings'), limit(10))
        : query(collection(db, 'contentSettings'), where('published', '==', true), limit(10)),
      (items) => {
        if (items.length === 0) return;
        setStudio((prev) => {
          let glossaryImageOverrides = prev.glossaryImageOverrides;
          let sceneVideoOverrides = prev.sceneVideoOverrides;
          for (const { id, data } of items) {
            if (id === 'glossary_images' && data.entries && typeof data.entries === 'object') {
              glossaryImageOverrides = data.entries as Record<string, string>;
            } else if (id === 'scene_videos' && data.entries && typeof data.entries === 'object') {
              sceneVideoOverrides = data.entries as Record<string, SceneVideoOverride>;
            }
          }
          return { ...prev, glossaryImageOverrides, sceneVideoOverrides };
        });
      }
    );

    // 5. Academic quizzes
    bindCollection<Record<string, unknown>>(
      'quizzes',
      isAdmin
        ? query(collection(db, 'quizzes'), limit(60))
        : query(collection(db, 'quizzes'), where('published', '==', true), limit(60)),
      (items) => {
        if (items.length === 0) return;
        const quizzes: AcademicQuiz[] = items.map(({ data }) => ({
          id: String(data.id),
          title: String(data.title ?? ''),
          subtitle: String(data.subtitle ?? ''),
          description: String(data.description ?? ''),
          category: data.category as AcademicQuiz['category'],
          unitId: data.unitId as AcademicQuiz['unitId'],
          active: Boolean(data.active),
          sourceRef: typeof data.sourceRef === 'string' ? data.sourceRef : undefined,
          questions: Array.isArray(data.questions) ? (data.questions as AcademicQuiz['questions']) : [],
          updatedAt: new Date().toISOString(),
        }));
        setAssessments((prev) => ({ ...prev, quizzes }));
      }
    );

    // 6. ARCS items
    bindCollection<Record<string, unknown>>(
      'arcsItems',
      isAdmin
        ? query(collection(db, 'arcsItems'), limit(60))
        : query(collection(db, 'arcsItems'), where('published', '==', true), limit(60)),
      (items) => {
        if (items.length === 0) return;
        const arcsItems: ArcsItem[] = items
          .map(({ data }) => ({
            id: String(data.id),
            number: Number(data.number ?? 1),
            dimension: data.dimension as ArcsItem['dimension'],
            prompt: String(data.prompt ?? ''),
            active: Boolean(data.active),
          }))
          .sort((a, b) => a.number - b.number);
        setAssessments((prev) => ({ ...prev, arcsItems }));
      }
    );

    // 7. Quiz submissions
    bindCollection<Record<string, unknown>>(
      'quizSubmissions',
      isAdmin
        ? query(collection(db, 'quizSubmissions'), limit(200))
        : query(collection(db, 'quizSubmissions'), where('ownerUid', '==', uid), limit(100)),
      (items) => {
        if (items.length === 0) return;
        const quizSubmissions: QuizSubmission[] = items
          .map(({ data }) => ({
            id: String(data.id),
            quizId: String(data.quizId),
            quizTitle: String(data.quizTitle ?? ''),
            category: data.category as QuizSubmission['category'],
            unitId: data.unitId as QuizSubmission['unitId'],
            studentId: String(data.studentId),
            studentName: String(data.studentName ?? ''),
            parallel: String(data.parallel ?? ''),
            score: Number(data.score ?? 0),
            total: Number(data.total ?? 1),
            grade10: Number(data.grade10 ?? 0),
            level: data.level as QuizSubmission['level'],
            ejeScores: (data.ejeScores as QuizSubmission['ejeScores']) ?? {
              eje1: { correct: 0, total: 0 },
              eje2: { correct: 0, total: 0 },
              eje3: { correct: 0, total: 0 },
            },
            answers: Array.isArray(data.answers) ? (data.answers as QuizSubmission['answers']) : [],
            durationSec: typeof data.durationSec === 'number' ? data.durationSec : undefined,
            completedAt: String(data.completedAt ?? new Date().toISOString()),
          }))
          .sort((a, b) => b.completedAt.localeCompare(a.completedAt));
        setAssessments((prev) => ({ ...prev, quizSubmissions }));
      }
    );

    // 8. ARCS submissions
    bindCollection<Record<string, unknown>>(
      'arcsSubmissions',
      isAdmin
        ? query(collection(db, 'arcsSubmissions'), limit(200))
        : query(collection(db, 'arcsSubmissions'), where('ownerUid', '==', uid), limit(100)),
      (items) => {
        if (items.length === 0) return;
        const arcsSubmissions: ArcsSubmission[] = items
          .map(({ data }) => ({
            id: String(data.id),
            studentId: String(data.studentId),
            studentName: String(data.studentName ?? ''),
            parallel: String(data.parallel ?? ''),
            phase: data.phase as ArcsSubmission['phase'],
            unitId: data.unitId as ArcsSubmission['unitId'],
            responses: (data.responses as ArcsSubmission['responses']) ?? {},
            dimensionTotals: (data.dimensionTotals as ArcsSubmission['dimensionTotals']) ?? {
              atencion: 0,
              relevancia: 0,
              confianza: 0,
              satisfaccion: 0,
            },
            dimensionAvgs: (data.dimensionAvgs as ArcsSubmission['dimensionAvgs']) ?? {
              atencion: 0,
              relevancia: 0,
              confianza: 0,
              satisfaccion: 0,
            },
            totalScore: Number(data.totalScore ?? 0),
            maxScore: Number(data.maxScore ?? 36),
            globalAvg: Number(data.globalAvg ?? 0),
            completedAt: String(data.completedAt ?? new Date().toISOString()),
          }))
          .sort((a, b) => b.completedAt.localeCompare(a.completedAt));
        setAssessments((prev) => ({ ...prev, arcsSubmissions }));
      }
    );

    // 9 & 10. Teacher-only collections (admin only)
    if (isAdmin) {
      bindCollection<Record<string, unknown>>(
        'observations',
        query(collection(db, 'observations'), limit(100)),
        (items) => {
          if (items.length === 0) return;
          const observations: ObservationRecord[] = items
            .map(({ data }) => ({
              id: String(data.id),
              teacherName: String(data.teacherName ?? ''),
              dateWeek: String(data.dateWeek ?? ''),
              activityTitle: String(data.activityTitle ?? ''),
              platformUsed: String(data.platformUsed ?? ''),
              studentsPresent: Number(data.studentsPresent ?? 0),
              durationMin: Number(data.durationMin ?? 0),
              indicators: Array.isArray(data.indicators)
                ? (data.indicators as ObservationRecord['indicators'])
                : [],
              disruptiveCount: Number(data.disruptiveCount ?? 0),
              technicalIncidents: String(data.technicalIncidents ?? ''),
              usedOfflineContingency: Boolean(data.usedOfflineContingency),
              generalNotes: String(data.generalNotes ?? ''),
              createdAt: String(data.dateWeek ?? new Date().toISOString()),
            }));
          setAssessments((prev) => ({ ...prev, observations }));
        }
      );

      bindCollection<Record<string, unknown>>(
        'ludicSessions',
        query(collection(db, 'ludicSessions'), limit(100)),
        (items) => {
          if (items.length === 0) return;
          const ludicSessions: LudicSessionRecord[] = items.map(({ data }) => ({
            id: String(data.id),
            activityTitle: String(data.activityTitle ?? ''),
            weekDate: String(data.weekDate ?? ''),
            dcd: String(data.dcd ?? ''),
            platformUrl: String(data.platformUrl ?? ''),
            durationMin: Number(data.durationMin ?? 0),
            phaseExperience: String(data.phaseExperience ?? ''),
            phaseReflection: String(data.phaseReflection ?? ''),
            phaseConceptualization: String(data.phaseConceptualization ?? ''),
            phaseApplication: String(data.phaseApplication ?? ''),
            mediation: String(data.mediation ?? ''),
            offlineContingency: String(data.offlineContingency ?? ''),
            firstAttemptHitsPct: String(data.firstAttemptHitsPct ?? ''),
            avgAttempts: String(data.avgAttempts ?? ''),
            avgResponseSec: String(data.avgResponseSec ?? ''),
            hardestConceptFeedback: String(data.hardestConceptFeedback ?? ''),
            visualEvidenceRef: String(data.visualEvidenceRef ?? ''),
            studentsAchieved: Number(data.studentsAchieved ?? 0),
            improvements: String(data.improvements ?? ''),
            createdAt: String(data.weekDate ?? new Date().toISOString()),
          }));
          setAssessments((prev) => ({ ...prev, ludicSessions }));
        }
      );
    }

    return () => {
      unsubs.forEach((fn) => fn());
    };
  }, [canSync, uid, isAdmin, setStudio, setAssessments]);

  // Diff-sync helper for pushing local mutations to Firestore
  const syncColDiff = useCallback(
    async (
      colName: string,
      entries: Array<{ id: string; payload: Record<string, unknown> }>,
      immutableOwnerKey: 'ownerUid' | 'authorUid',
      allowDelete: boolean,
      forcePush = false
    ) => {
      const { jsonMap, knownIds, ownerMap } = ensureColMaps(colName);
      const nextIds = new Set<string>();

      for (const entry of entries) {
        nextIds.add(entry.id);
        const json = stableJson(entry.payload);
        if (!forcePush && jsonMap.get(entry.id) === json) continue;
        await upsertDoc(colName, entry.id, entry.payload, knownIds, ownerMap, immutableOwnerKey);
        jsonMap.set(entry.id, json);
      }

      if (allowDelete) {
        for (const existingId of Array.from(knownIds)) {
          if (!nextIds.has(existingId)) {
            try {
              await deleteDoc(doc(db, colName, existingId));
              knownIds.delete(existingId);
              jsonMap.delete(existingId);
              ownerMap.delete(existingId);
            } catch (err) {
              handleFirestoreError(err, OperationType.DELETE, `${colName}/${existingId}`);
            }
          }
        }
      }
    },
    []
  );

  const pushStateChanges = useCallback(
    async (forcePush: boolean) => {
      if (!canSync || !uid) return;
      const curStudio = studioRef.current;
      const curAssess = assessmentsRef.current;
      setIsSyncing(true);
      setSyncError(null);

      try {
        // Sync students (non-admin only pushes their own active student record)
        const studentOwnerMap = ensureColMaps('students').ownerMap;
        const studentsToSync = isAdmin
          ? curStudio.students
          : curStudio.students.filter(
              (s) =>
                s.id === curStudio.activeStudentId ||
                studentOwnerMap.get(toSafeId(s.id, 'est')) === uid
            );
        await syncColDiff(
          'students',
          studentsToSync.map((s) => {
            const sid = toSafeId(s.id, 'est');
            const owner = studentOwnerMap.get(sid) ?? uid;
            return { id: sid, payload: buildStudentPayload(s, owner) };
          }),
          'ownerUid',
          isAdmin && (forcePush || hydratedColsRef.current.has('students')),
          forcePush
        );

        // Admin-only curriculum & teacher collections
        if (isAdmin) {
          await syncColDiff(
            'storyOverrides',
            Object.entries(curStudio.storyOverrides).map(([storyId, ov]) => ({
              id: toSafeId(storyId, 'story'),
              payload: buildStoryOverridePayload(storyId, ov, uid),
            })),
            'authorUid',
            hydratedColsRef.current.has('storyOverrides'),
            forcePush
          );

          await syncColDiff(
            'customGames',
            curStudio.customGames.map((g) => ({
              id: toSafeId(g.id, 'game'),
              payload: buildCustomGamePayload(g, uid),
            })),
            'authorUid',
            hydratedColsRef.current.has('customGames'),
            forcePush
          );

          const settingDocs: Array<{ id: string; payload: Record<string, unknown> }> = [];
          if (curStudio.glossaryImageOverrides && Object.keys(curStudio.glossaryImageOverrides).length > 0) {
            settingDocs.push({
              id: 'glossary_images',
              payload: buildContentSettingPayload('glossary_images', curStudio.glossaryImageOverrides, uid),
            });
          }
          if (curStudio.sceneVideoOverrides && Object.keys(curStudio.sceneVideoOverrides).length > 0) {
            settingDocs.push({
              id: 'scene_videos',
              payload: buildContentSettingPayload('scene_videos', curStudio.sceneVideoOverrides, uid),
            });
          }
          if (settingDocs.length > 0) {
            await syncColDiff('contentSettings', settingDocs, 'authorUid', false, forcePush);
          }

          await syncColDiff(
            'quizzes',
            curAssess.quizzes.map((q) => ({
              id: toSafeId(q.id, 'quiz'),
              payload: buildQuizPayload(q, uid),
            })),
            'authorUid',
            hydratedColsRef.current.has('quizzes'),
            forcePush
          );

          await syncColDiff(
            'arcsItems',
            curAssess.arcsItems.map((it) => ({
              id: toSafeId(it.id, 'arcs'),
              payload: buildArcsItemPayload(it, uid),
            })),
            'authorUid',
            hydratedColsRef.current.has('arcsItems'),
            forcePush
          );

          await syncColDiff(
            'observations',
            curAssess.observations.map((obs) => ({
              id: toSafeId(obs.id, 'obs'),
              payload: buildObservationPayload(obs, uid),
            })),
            'authorUid',
            hydratedColsRef.current.has('observations'),
            forcePush
          );

          await syncColDiff(
            'ludicSessions',
            curAssess.ludicSessions.map((rec) => ({
              id: toSafeId(rec.id, 'ludic'),
              payload: buildLudicSessionPayload(rec, uid),
            })),
            'authorUid',
            hydratedColsRef.current.has('ludicSessions'),
            forcePush
          );
        }

        // Quiz submissions (create new submissions; admin can also update/delete)
        const qSubOwnerMap = ensureColMaps('quizSubmissions').ownerMap;
        await syncColDiff(
          'quizSubmissions',
          curAssess.quizSubmissions
            .filter((s) => isAdmin || !ensureColMaps('quizSubmissions').knownIds.has(toSafeId(s.id, 'qsub')))
            .map((s) => {
              const sid = toSafeId(s.id, 'qsub');
              return { id: sid, payload: buildQuizSubmissionPayload(s, qSubOwnerMap.get(sid) ?? uid) };
            }),
          'ownerUid',
          isAdmin && hydratedColsRef.current.has('quizSubmissions'),
          forcePush
        );

        // ARCS submissions (create new submissions; admin can also update/delete)
        const aSubOwnerMap = ensureColMaps('arcsSubmissions').ownerMap;
        await syncColDiff(
          'arcsSubmissions',
          curAssess.arcsSubmissions
            .filter((s) => isAdmin || !ensureColMaps('arcsSubmissions').knownIds.has(toSafeId(s.id, 'asub')))
            .map((s) => {
              const sid = toSafeId(s.id, 'asub');
              return { id: sid, payload: buildArcsSubmissionPayload(s, aSubOwnerMap.get(sid) ?? uid) };
            }),
          'ownerUid',
          isAdmin && hydratedColsRef.current.has('arcsSubmissions'),
          forcePush
        );

        setLastSyncedAt(new Date().toISOString());
      } catch {
        setSyncError('Error al sincronizar cambios con la nube.');
      } finally {
        setIsSyncing(false);
      }
    },
    [canSync, uid, isAdmin, syncColDiff]
  );

  // Debounced outgoing sync whenever local state changes (skipped during incoming snapshot apply)
  useEffect(() => {
    if (!canSync || !uid || remoteLockRef.current > 0) return;
    if (!hydratedColsRef.current.has('students')) return;
    // Wait until initial cloud state is hydrated; never auto-seed empty collections on mount.
    if (ensureColMaps('students').knownIds.size === 0 && !isAdmin) return;

    const timer = window.setTimeout(() => {
      if (remoteLockRef.current > 0) return;
      void pushStateChanges(false);
    }, 1500);

    return () => window.clearTimeout(timer);
  }, [canSync, uid, isAdmin, studio, assessments, pushStateChanges]);

  const pushAllLocalToCloud = useCallback(async () => {
    await pushStateChanges(true);
    if (canSync && isAdmin && uid) {
      try {
        await pushLocalTimelineMapToCloud(uid);
      } catch {
        // Error details are already surfaced by handleFirestoreError.
      }
    }
  }, [pushStateChanges, canSync, isAdmin, uid]);

  return {
    isCloudConnected: canSync,
    isSyncing,
    lastSyncedAt,
    syncError,
    pushAllLocalToCloud,
  };
}
