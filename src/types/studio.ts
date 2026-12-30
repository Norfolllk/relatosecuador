import { CharacterId, SectionId, StoryScene, UnitId } from './curriculum';

export type UserRole = 'estudiante' | 'profesor' | 'desarrollador';

export type GameKind = 'trivia' | 'emparejar' | 'secuencia';

export interface TriviaItem {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface MatchPairItem {
  id: string;
  left: string;
  right: string;
}

export interface SequenceStepItem {
  id: string;
  label: string;
  detail?: string;
}

export interface CustomGame {
  id: string;
  title: string;
  description: string;
  kind: GameKind;
  unitId: UnitId | 'all';
  guideCharacter: CharacterId;
  createdBy: 'sistema' | 'desarrollador' | 'profesor';
  updatedAt: string;
  triviaItems?: TriviaItem[];
  matchPairs?: MatchPairItem[];
  sequenceSteps?: SequenceStepItem[];
}

export interface SceneOverride {
  title?: string;
  character?: CharacterId;
  characterLine?: string;
  narration?: string;
  keyConcepts?: string[];
  artworkSrc?: string;
  artworkCaption?: string;
  useSvgFallback?: boolean;
  conceptImages?: Record<number, string>;
  quiz?: StoryScene['quiz'];
}

export interface StoryOverride {
  title?: string;
  subtitle?: string;
  summary?: string;
  coverImage?: string;
  scenes?: Record<string, SceneOverride>;
  updatedAt: string;
}

export type ProgressEventType =
  | 'story_completed'
  | 'scene_read'
  | 'quiz_answered'
  | 'game_completed';

export interface ProgressHistoryEvent {
  id: string;
  studentId: string;
  type: ProgressEventType;
  title: string;
  detail: string;
  unitId?: UnitId | 'all';
  sectionId?: SectionId;
  scorePercent?: number;
  timestamp: string;
}

export interface QuizAttemptRecord {
  storyId: string;
  sceneId: string;
  unitId: UnitId;
  correct: boolean;
  timestamp: string;
}

export interface GameResultRecord {
  gameId: string;
  gameTitle: string;
  unitId: UnitId | 'all';
  score: number;
  total: number;
  timestamp: string;
}

export type FavoriteStudyFormat = 'video' | 'historia' | 'juego' | 'glosario';

export interface StudentSurveyResponse {
  id: string;
  studentId: string;
  unitId: UnitId | 'all';
  enjoymentRating: number; // 1..5
  clarityRating: number; // 1..5
  confidenceLevel: number; // 1..5
  favoriteFormat: FavoriteStudyFormat;
  improvementNote: string;
  createdAt: string;
}

export interface StudySheetNote {
  id: string;
  studentId: string;
  unitId: UnitId;
  strength: string;
  toImprove: string;
  nextAction: string;
  createdAt: string;
}

export interface StudentProfile {
  id: string;
  name: string;
  parallel: string;
  schedule?: string;
  accessCode?: string;
  avatarCharacter: CharacterId;
  completedStoryIds: string[];
  scenesReadIds: string[];
  quizAttempts: QuizAttemptRecord[];
  gameResults: GameResultRecord[];
  history: ProgressHistoryEvent[];
  relicFragments?: Record<string, number[]>;
  unlockedRelics?: string[];
  surveys?: StudentSurveyResponse[];
  studySheets?: StudySheetNote[];
  lastActiveAt: string;
}

export type VideoAmbientKind = 'jungle' | 'ocean' | 'volcano' | 'highlands';

export interface VideoShotOverride {
  label: string;
  narration: string;
  imageSrc?: string;
}

export interface SceneVideoOverride {
  customVideoUrl?: string;
  customVideoName?: string;
  ambientKind?: VideoAmbientKind;
  showSunbeams?: boolean;
  showMist?: boolean;
  showMotes?: boolean;
  showBirds?: boolean;
  durationScale?: number;
  shots?: VideoShotOverride[];
  updatedAt: string;
}

export interface StudioState {
  role: UserRole;
  activeStudentId: string;
  students: StudentProfile[];
  storyOverrides: Record<string, StoryOverride>;
  customGames: CustomGame[];
  glossaryImageOverrides?: Record<string, string>;
  sceneVideoOverrides?: Record<string, SceneVideoOverride>;
}

export interface EffectiveStoryResult {
  stories: import('./curriculum').TopicStory[];
  overriddenStoryCount: number;
  overriddenSceneCount: number;
}
