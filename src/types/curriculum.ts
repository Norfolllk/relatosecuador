export type UnitId = 'u3' | 'u4' | 'u5' | 'u6';

export type SectionId = 'historia' | 'espacio' | 'convivencia';

export type CharacterId = 'amaru' | 'sisa' | 'inti' | 'killa';

export type DiagramType =
  | 'cultivos-americanos'
  | 'culturas-tempranas'
  | 'amazonia-rios'
  | 'galapagos-islas'
  | 'areas-protegidas'
  | 'sedentarismo-trueque'
  | 'ceramica-regiones'
  | 'sociedades-textil'
  | 'volcanes-pisos'
  | 'mochila-emergencia'
  | 'senorios-estructura'
  | 'censo-diversidad'
  | 'efecto-invernadero'
  | 'tahuantinsuyo-suyos'
  | 'crisis-incario'
  | 'huellas-ingapirca'
  | 'movilidad-pueblos'
  | 'ecuador-clima';

export interface StoryHotspot {
  id: string;
  label: string;
  x: number; // percentage 10-90
  y: number; // percentage 15-85
  concept: string;
  detail: string;
}

export interface SceneQuiz {
  question: string;
  options: string[];
  correctIndex: number;
  feedbackCorrect: string;
  feedbackIncorrect: string;
}

export interface StoryScene {
  id: string;
  title: string;
  character: CharacterId;
  characterLine: string;
  narration: string;
  keyConcepts: string[];
  glossaryTerms: string[];
  illustrationKey: string;
  artworkSrc?: string;
  artworkCaption: string;
  diagramType?: DiagramType;
  diagramTitle?: string;
  hotspots?: StoryHotspot[];
  quiz?: SceneQuiz;
}

export interface TopicStory {
  id: string;
  unitId: UnitId;
  sectionId: SectionId;
  chapterTitle: string;
  sectionTitle: string;
  pages: string;
  dcd: string;
  title: string;
  subtitle: string;
  summary: string;
  leadCharacter: CharacterId;
  coverKey: string;
  coverImage?: string;
  worldConnection?: {
    title: string;
    page: string;
    note: string;
  };
  scenes: StoryScene[];
}

export interface UnitOverview {
  id: UnitId;
  number: number;
  title: string;
  pages: string;
  description: string;
  coverImage: string;
  keyFocus: string[];
}

export interface CharacterProfile {
  id: CharacterId;
  name: string;
  role: string;
  specialty: string;
  greeting: string;
  accentHex: string;
  bgTint: string;
}

export interface GlossaryEntry {
  term: string;
  definition: string;
  unitRef: string;
}
