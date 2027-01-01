import { ALL_STORIES } from '../data/curriculum';
import { DEFAULT_GAMES } from '../data/defaultGames';
import { allTwentyFiveFragments } from '../data/relicsData';
import { TopicStory, UnitId } from '../types/curriculum';
import {
  EffectiveStoryResult,
  ProgressHistoryEvent,
  StoryOverride,
  StudentProfile,
  StudioState,
} from '../types/studio';

export const STUDIO_STORAGE_KEY = 'relatos-ecuador-5egb-studio-v2';
const LEGACY_COMPLETED_KEY = 'relatos-ecuador-5egb-completed-v1';

function readLegacyCompleted(): string[] {
  try {
    const raw = localStorage.getItem(LEGACY_COMPLETED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function createSeedStudents(legacyCompleted: string[]): StudentProfile[] {
  return [
    {
      id: 'stu-active',
      name: 'Camila Yánez',
      parallel: '5.º EGB A',
      avatarCharacter: 'sisa',
      completedStoryIds:
        legacyCompleted.length > 0
          ? legacyCompleted
          : ['u3-origen-agricultura', 'u3-transicion-culturas', 'u4-nomadismo-valdivia'],
      scenesReadIds: [
        'u3-agri-1', 'u3-agri-2', 'u3-agri-3', 'u3-agri-4', 'u3-agri-5',
        'u3-trans-1', 'u3-trans-2', 'u3-trans-3', 'u3-trans-4', 'u3-trans-5',
        'u4-nom-1', 'u4-nom-2', 'u4-nom-3', 'u4-nom-4', 'u4-nom-5',
      ],
      quizAttempts: [
        { storyId: 'u3-origen-agricultura', sceneId: 'u3-agri-5', unitId: 'u3', correct: true, timestamp: '2026-12-13T15:18:00.000Z' },
        { storyId: 'u3-transicion-culturas', sceneId: 'u3-trans-5', unitId: 'u3', correct: true, timestamp: '2026-12-14T16:40:00.000Z' },
        { storyId: 'u4-nomadismo-valdivia', sceneId: 'u4-nom-5', unitId: 'u4', correct: true, timestamp: '2026-12-15T18:10:00.000Z' },
      ],
      gameResults: [
        { gameId: 'game-culturas-ecuador', gameTitle: 'Culturas y territorios del Ecuador antiguo', unitId: 'u4', score: 4, total: 4, timestamp: '2026-12-16T14:25:00.000Z' },
      ],
      history: [
        { id: 'ev-cam-1', studentId: 'stu-active', type: 'story_completed', title: 'Completó: De recolectores a guardianes de la semilla', detail: 'Unidad 3 · 5/5 escenas recorridas', unitId: 'u3', sectionId: 'historia', scorePercent: 100, timestamp: '2026-12-13T15:20:00.000Z' },
        { id: 'ev-cam-2', studentId: 'stu-active', type: 'story_completed', title: 'Completó: Las Vegas, Valdivia y las primeras aldeas', detail: 'Unidad 3 · Acertó el cuestionario final', unitId: 'u3', sectionId: 'historia', scorePercent: 100, timestamp: '2026-12-14T16:42:00.000Z' },
        { id: 'ev-cam-3', studentId: 'stu-active', type: 'story_completed', title: 'Completó: La aldea de Real Alto y las conchas viajeras', detail: 'Unidad 4 · Trueque y concha Spondylus', unitId: 'u4', sectionId: 'historia', scorePercent: 100, timestamp: '2026-12-15T18:12:00.000Z' },
        { id: 'ev-cam-4', studentId: 'stu-active', type: 'game_completed', title: 'Superó el juego: Culturas y territorios del Ecuador antiguo', detail: '4 de 4 pares relacionados correctamente', unitId: 'u4', scorePercent: 100, timestamp: '2026-12-16T14:25:00.000Z' },
      ],
      lastActiveAt: '2026-12-16T14:25:00.000Z',
      relicFragments: {
        'u3-agricultura': allTwentyFiveFragments(),
        'u3-transicion-ecuador': Array.from({ length: 14 }, (_, i) => i),
        'u4-nomadismo-valdivia': Array.from({ length: 19 }, (_, i) => i),
      },
      unlockedRelics: ['u3-agricultura'],
    },
    {
      id: 'stu-mateo',
      name: 'Mateo Cevallos',
      parallel: '5.º EGB A',
      avatarCharacter: 'inti',
      completedStoryIds: [
        'u3-origen-agricultura', 'u3-transicion-culturas', 'u3-region-amazonica',
        'u3-galapagos-insular', 'u4-nomadismo-valdivia', 'u4-volcanes-prevencion', 'u5-senorios-etnicos',
      ],
      scenesReadIds: Array.from({ length: 36 }, (_, idx) => `seed-m-${idx}`),
      quizAttempts: [
        { storyId: 'u3-origen-agricultura', sceneId: 'u3-agri-5', unitId: 'u3', correct: true, timestamp: '2026-12-10T10:15:00.000Z' },
        { storyId: 'u3-region-amazonica', sceneId: 'u3-amaz-5', unitId: 'u3', correct: true, timestamp: '2026-12-11T11:20:00.000Z' },
        { storyId: 'u4-volcanes-prevencion', sceneId: 'u4-vol-5', unitId: 'u4', correct: false, timestamp: '2026-12-14T14:05:00.000Z' },
        { storyId: 'u4-volcanes-prevencion', sceneId: 'u4-vol-5', unitId: 'u4', correct: true, timestamp: '2026-12-14T14:07:00.000Z' },
        { storyId: 'u5-senorios-etnicos', sceneId: 'u5-sen-5', unitId: 'u5', correct: true, timestamp: '2026-12-16T09:50:00.000Z' },
      ],
      gameResults: [
        { gameId: 'game-prevencion-volcanica', gameTitle: 'Ordena el plan familiar ante caída de ceniza', unitId: 'u4', score: 5, total: 5, timestamp: '2026-12-15T16:15:00.000Z' },
        { gameId: 'game-desafio-5egb', gameTitle: 'Desafío relámpago: Historia, geografía y convivencia', unitId: 'all', score: 4, total: 4, timestamp: '2026-12-16T10:05:00.000Z' },
      ],
      history: [
        { id: 'ev-mat-1', studentId: 'stu-mateo', type: 'story_completed', title: 'Completó: Gigantes nevados, ríos y mochila lista', detail: 'Unidad 4 · Prevención volcánica', unitId: 'u4', sectionId: 'espacio', scorePercent: 85, timestamp: '2026-12-14T14:10:00.000Z' },
        { id: 'ev-mat-2', studentId: 'stu-mateo', type: 'game_completed', title: 'Superó el juego: Ordena el plan familiar ante caída de ceniza', detail: '5 de 5 pasos en secuencia exacta', unitId: 'u4', scorePercent: 100, timestamp: '2026-12-15T16:15:00.000Z' },
        { id: 'ev-mat-3', studentId: 'stu-mateo', type: 'story_completed', title: 'Completó: Señoríos étnicos y confederaciones', detail: 'Unidad 5 · Historia e identidad', unitId: 'u5', sectionId: 'historia', scorePercent: 100, timestamp: '2026-12-16T09:55:00.000Z' },
      ],
      lastActiveAt: '2026-12-16T10:05:00.000Z',
      relicFragments: {
        'u3-agricultura': allTwentyFiveFragments(),
        'u3-amazonia': allTwentyFiveFragments(),
        'u4-nomadismo-valdivia': allTwentyFiveFragments(),
        'u4-volcanes-climas': Array.from({ length: 15 }, (_, i) => i),
        'u5-senorios': Array.from({ length: 10 }, (_, i) => i),
      },
      unlockedRelics: ['u3-agricultura', 'u3-amazonia', 'u4-nomadismo-valdivia'],
    },
    {
      id: 'stu-valentina',
      name: 'Valentina Quishpe',
      parallel: '5.º EGB A',
      avatarCharacter: 'killa',
      completedStoryIds: [
        'u3-origen-agricultura', 'u3-transicion-culturas', 'u3-region-amazonica',
        'u3-galapagos-insular', 'u3-areas-protegidas', 'u4-nomadismo-valdivia',
        'u4-ceramica-temprana', 'u4-sociedades-textiles', 'u4-volcanes-prevencion',
        'u5-senorios-etnicos', 'u6-imperio-inca',
      ],
      scenesReadIds: Array.from({ length: 56 }, (_, idx) => `seed-v-${idx}`),
      quizAttempts: [
        { storyId: 'u3-areas-protegidas', sceneId: 'u3-area-5', unitId: 'u3', correct: true, timestamp: '2026-12-12T12:10:00.000Z' },
        { storyId: 'u4-ceramica-temprana', sceneId: 'u4-cer-5', unitId: 'u4', correct: true, timestamp: '2026-12-13T17:30:00.000Z' },
        { storyId: 'u5-senorios-etnicos', sceneId: 'u5-sen-5', unitId: 'u5', correct: true, timestamp: '2026-12-15T15:00:00.000Z' },
        { storyId: 'u6-imperio-inca', sceneId: 'u6-imp-5', unitId: 'u6', correct: true, timestamp: '2026-12-16T17:20:00.000Z' },
      ],
      gameResults: [
        { gameId: 'game-culturas-ecuador', gameTitle: 'Culturas y territorios del Ecuador antiguo', unitId: 'u4', score: 4, total: 4, timestamp: '2026-12-14T19:00:00.000Z' },
        { gameId: 'game-desafio-5egb', gameTitle: 'Desafío relámpago: Historia, geografía y convivencia', unitId: 'all', score: 4, total: 4, timestamp: '2026-12-16T17:30:00.000Z' },
      ],
      history: [
        { id: 'ev-val-1', studentId: 'stu-valentina', type: 'story_completed', title: 'Completó: Las cinco maravillas protegidas del país', detail: 'Unidad 3 · Completó toda la Unidad 3 (5/5)', unitId: 'u3', sectionId: 'convivencia', scorePercent: 100, timestamp: '2026-12-12T12:15:00.000Z' },
        { id: 'ev-val-2', studentId: 'stu-valentina', type: 'story_completed', title: 'Completó: El Tahuantinsuyo y los cuatro suyos', detail: 'Unidad 6 · Ingreso a contenidos de Unidad 6', unitId: 'u6', sectionId: 'historia', scorePercent: 100, timestamp: '2026-12-16T17:22:00.000Z' },
      ],
      lastActiveAt: '2026-12-16T17:30:00.000Z',
      relicFragments: {
        'u3-agricultura': allTwentyFiveFragments(),
        'u3-transicion-ecuador': allTwentyFiveFragments(),
        'u3-amazonia': allTwentyFiveFragments(),
        'u3-galapagos': allTwentyFiveFragments(),
        'u3-areas-protegidas': allTwentyFiveFragments(),
        'u4-ceramica': Array.from({ length: 20 }, (_, i) => i),
        'u5-senorios': Array.from({ length: 15 }, (_, i) => i),
        'u6-imperio-inca': Array.from({ length: 9 }, (_, i) => i),
      },
      unlockedRelics: [
        'u3-agricultura',
        'u3-transicion-ecuador',
        'u3-amazonia',
        'u3-galapagos',
        'u3-areas-protegidas',
      ],
    },
    {
      id: 'stu-sebastian',
      name: 'Sebastián Zambrano',
      parallel: '5.º EGB B',
      avatarCharacter: 'amaru',
      completedStoryIds: ['u3-origen-agricultura', 'u3-region-amazonica'],
      scenesReadIds: Array.from({ length: 14 }, (_, idx) => `seed-s-${idx}`),
      quizAttempts: [
        { storyId: 'u3-origen-agricultura', sceneId: 'u3-agri-5', unitId: 'u3', correct: false, timestamp: '2026-12-13T11:00:00.000Z' },
        { storyId: 'u3-origen-agricultura', sceneId: 'u3-agri-5', unitId: 'u3', correct: true, timestamp: '2026-12-13T11:04:00.000Z' },
        { storyId: 'u3-region-amazonica', sceneId: 'u3-amaz-5', unitId: 'u3', correct: false, timestamp: '2026-12-15T12:30:00.000Z' },
      ],
      gameResults: [
        { gameId: 'game-desafio-5egb', gameTitle: 'Desafío relámpago: Historia, geografía y convivencia', unitId: 'all', score: 3, total: 4, timestamp: '2026-12-15T12:40:00.000Z' },
      ],
      history: [
        { id: 'ev-seb-1', studentId: 'stu-sebastian', type: 'quiz_answered', title: 'Respondió cuestionario: La Amazonía y sus ocho pueblos', detail: 'Requiere repaso de cuencas amazónicas', unitId: 'u3', sectionId: 'espacio', scorePercent: 50, timestamp: '2026-12-15T12:30:00.000Z' },
        { id: 'ev-seb-2', studentId: 'stu-sebastian', type: 'game_completed', title: 'Jugó: Desafío relámpago: Historia, geografía y convivencia', detail: '3 de 4 respuestas correctas', unitId: 'all', scorePercent: 75, timestamp: '2026-12-15T12:40:00.000Z' },
      ],
      lastActiveAt: '2026-12-15T12:40:00.000Z',
      relicFragments: {
        'u3-agricultura': Array.from({ length: 13 }, (_, i) => i),
        'u3-amazonia': Array.from({ length: 8 }, (_, i) => i),
      },
      unlockedRelics: [],
    },
    {
      id: 'stu-diego',
      name: 'Diego Tipantuña',
      parallel: '5.º EGB B',
      avatarCharacter: 'inti',
      completedStoryIds: [
        'u3-origen-agricultura', 'u3-transicion-culturas', 'u4-nomadismo-valdivia',
        'u4-volcanes-prevencion', 'u4-cuidado-areas',
      ],
      scenesReadIds: Array.from({ length: 28 }, (_, idx) => `seed-d-${idx}`),
      quizAttempts: [
        { storyId: 'u4-volcanes-prevencion', sceneId: 'u4-vol-5', unitId: 'u4', correct: true, timestamp: '2026-12-14T18:05:00.000Z' },
        { storyId: 'u4-cuidado-areas', sceneId: 'u4-cuid-5', unitId: 'u4', correct: true, timestamp: '2026-12-16T11:15:00.000Z' },
      ],
      gameResults: [
        { gameId: 'game-prevencion-volcanica', gameTitle: 'Ordena el plan familiar ante caída de ceniza', unitId: 'u4', score: 5, total: 5, timestamp: '2026-12-16T11:30:00.000Z' },
      ],
      history: [
        { id: 'ev-die-1', studentId: 'stu-diego', type: 'story_completed', title: 'Completó: Seis compromisos para proteger nuestro hogar', detail: 'Unidad 4 · La convivencia', unitId: 'u4', sectionId: 'convivencia', scorePercent: 100, timestamp: '2026-12-16T11:18:00.000Z' },
      ],
      lastActiveAt: '2026-12-16T11:30:00.000Z',
      relicFragments: {
        'u3-agricultura': allTwentyFiveFragments(),
        'u4-nomadismo-valdivia': allTwentyFiveFragments(),
        'u4-cuidado-areas': Array.from({ length: 15 }, (_, i) => i),
        'u6-cambio-climatico-ec': Array.from({ length: 18 }, (_, i) => i),
      },
      unlockedRelics: ['u3-agricultura', 'u4-nomadismo-valdivia'],
    },
  ];
}

export function loadStudioState(): StudioState {
  const legacyCompleted = readLegacyCompleted();
  try {
    const raw = localStorage.getItem(STUDIO_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StudioState>;
      const rawStudents =
        Array.isArray(parsed.students) && parsed.students.length > 0
          ? parsed.students
          : createSeedStudents(legacyCompleted);
      const students = rawStudents.map((stu) => {
        const unlocked = Array.isArray(stu.unlockedRelics) ? stu.unlockedRelics : [];
        const currentFragments = stu.relicFragments ?? {};
        if (unlocked.length === 0) return stu;
        let changed = false;
        const upgradedFragments: Record<string, number[]> = { ...currentFragments };
        for (const storyId of unlocked) {
          const existing = upgradedFragments[storyId];
          if (!Array.isArray(existing) || existing.length < 25) {
            upgradedFragments[storyId] = allTwentyFiveFragments();
            changed = true;
          }
        }
        return changed ? { ...stu, relicFragments: upgradedFragments } : stu;
      });
      const customGames =
        Array.isArray(parsed.customGames) && parsed.customGames.length > 0
          ? parsed.customGames.map((game) => {
              const defGame = DEFAULT_GAMES.find((d) => d.id === game.id);
              if (!defGame || !Array.isArray(defGame.triviaItems) || !Array.isArray(game.triviaItems)) {
                return game;
              }
              const existingIds = new Set(game.triviaItems.map((item) => item.id));
              const missingItems = defGame.triviaItems.filter((item) => !existingIds.has(item.id));
              if (missingItems.length === 0) return game;
              return { ...game, triviaItems: [...game.triviaItems, ...missingItems] };
            })
          : DEFAULT_GAMES;
      const validActiveStudentId = students.some((s) => s.id === parsed.activeStudentId)
        ? parsed.activeStudentId!
        : students[0].id;
      return {
        role:
          parsed.role === 'profesor' || parsed.role === 'desarrollador'
            ? parsed.role
            : 'estudiante',
        activeStudentId: validActiveStudentId,
        students,
        storyOverrides: parsed.storyOverrides ?? {},
        glossaryImageOverrides: parsed.glossaryImageOverrides ?? {},
        sceneVideoOverrides: parsed.sceneVideoOverrides ?? {},
        customGames,
      };
    }
  } catch {
    // ignore
  }

  const students = createSeedStudents(legacyCompleted);
  return {
    role: 'estudiante',
    activeStudentId: students[0].id,
    students,
    storyOverrides: {},
    glossaryImageOverrides: {},
    sceneVideoOverrides: {},
    customGames: DEFAULT_GAMES,
  };
}

export function saveStudioState(state: StudioState): void {
  try {
    localStorage.setItem(STUDIO_STORAGE_KEY, JSON.stringify(state));
    const active = state.students.find((s) => s.id === state.activeStudentId);
    if (active) {
      localStorage.setItem(LEGACY_COMPLETED_KEY, JSON.stringify(active.completedStoryIds));
    }
  } catch {
    // ignore
  }
}

export function applyStoryOverrides(
  baseStories: TopicStory[],
  overrides: Record<string, StoryOverride>
): EffectiveStoryResult {
  let overriddenStoryCount = 0;
  let overriddenSceneCount = 0;

  const stories = baseStories.map((story) => {
    const ov = overrides[story.id];
    if (!ov) return story;

    const hasStoryFields = Boolean(ov.title || ov.subtitle || ov.summary || ov.coverImage);
    const sceneOverrides = ov.scenes ?? {};
    const modifiedScenesCount = Object.keys(sceneOverrides).length;

    if (hasStoryFields || modifiedScenesCount > 0) {
      overriddenStoryCount += 1;
      overriddenSceneCount += modifiedScenesCount;
    }

    return {
      ...story,
      title: ov.title ?? story.title,
      subtitle: ov.subtitle ?? story.subtitle,
      summary: ov.summary ?? story.summary,
      coverImage: ov.coverImage ?? story.coverImage,
      scenes: story.scenes.map((scene) => {
        const scOv = sceneOverrides[scene.id];
        if (!scOv) return scene;
        return {
          ...scene,
          title: scOv.title ?? scene.title,
          character: scOv.character ?? scene.character,
          characterLine: scOv.characterLine ?? scene.characterLine,
          narration: scOv.narration ?? scene.narration,
          keyConcepts: scOv.keyConcepts ?? scene.keyConcepts,
          artworkCaption: scOv.artworkCaption ?? scene.artworkCaption,
          artworkSrc: scOv.useSvgFallback
            ? undefined
            : scOv.artworkSrc !== undefined
            ? scOv.artworkSrc || undefined
            : scene.artworkSrc,
          quiz: scOv.quiz !== undefined ? scOv.quiz : scene.quiz,
        };
      }),
    };
  });

  return { stories, overriddenStoryCount, overriddenSceneCount };
}

export function extractConceptImageOverrides(
  overrides: Record<string, StoryOverride>
): Record<string, string> {
  const map: Record<string, string> = {};
  for (const storyOv of Object.values(overrides)) {
    const scenes = storyOv.scenes ?? {};
    for (const [sceneId, scOv] of Object.entries(scenes)) {
      const imgs = scOv.conceptImages ?? {};
      for (const [idxKey, src] of Object.entries(imgs)) {
        if (src && src.trim().length > 0) {
          map[`${sceneId}::${idxKey}`] = src.trim();
        }
      }
    }
  }
  return map;
}

export function computeStudentQuizAccuracy(student: StudentProfile): number | null {
  if (student.quizAttempts.length === 0) return null;
  const ok = student.quizAttempts.filter((a) => a.correct).length;
  return Math.round((ok / student.quizAttempts.length) * 100);
}

export function computeStudentGameAccuracy(student: StudentProfile): number | null {
  if (student.gameResults.length === 0) return null;
  const totalScore = student.gameResults.reduce((acc, g) => acc + g.score, 0);
  const totalMax = student.gameResults.reduce((acc, g) => acc + Math.max(1, g.total), 0);
  return Math.round((totalScore / totalMax) * 100);
}

export function getUnitCoverageStats(stories: TopicStory[]) {
  const unitOrder: UnitId[] = ['u3', 'u4', 'u5', 'u6'];
  return unitOrder.map((unitId) => {
    const unitStories = stories.filter((s) => s.unitId === unitId);
    const totalScenes = unitStories.reduce((acc, s) => acc + s.scenes.length, 0);
    const illustratedScenes = unitStories.reduce(
      (acc, s) => acc + s.scenes.filter((sc) => Boolean(sc.artworkSrc)).length,
      0
    );
    const missingScenes = unitStories.flatMap((s) =>
      s.scenes
        .filter((sc) => !sc.artworkSrc)
        .map((sc) => ({ storyId: s.id, storyTitle: s.title, sceneId: sc.id, sceneTitle: sc.title }))
    );
    return {
      unitId,
      storiesCount: unitStories.length,
      totalScenes,
      illustratedScenes,
      missingScenes,
    };
  });
}

export function buildUpdatedMarkdownScript(stories: TopicStory[]): string {
  const lines: string[] = [
    '# Guion y Narración de Escenas — Relatos del Ecuador (5.º EGB)',
    '',
    `Exportado el ${new Date().toLocaleDateString('es-EC')} · ${stories.length} temas · ${stories.reduce((a, s) => a + s.scenes.length, 0)} escenas`,
    '',
  ];

  for (const story of stories) {
    lines.push(`## ${story.chapterTitle} — ${story.title}`);
    lines.push(`- **Eje:** ${story.sectionTitle} (${story.pages} · ${story.dcd})`);
    lines.push(`- **Resumen:** ${story.summary}`);
    lines.push('');
    story.scenes.forEach((sc, idx) => {
      lines.push(`### Escena ${idx + 1}: ${sc.title} (\`${sc.id}\`)`);
      lines.push(`- **Personaje guía:** ${sc.character}`);
      lines.push(`- **Diálogo:** «${sc.characterLine}»`);
      lines.push(`- **Narración:** ${sc.narration}`);
      lines.push(`- **Ilustración:** ${sc.artworkSrc ? sc.artworkSrc : `SVG interactivo (${sc.illustrationKey})`}`);
      lines.push(`- **Pie de lámina:** ${sc.artworkCaption}`);
      if (sc.keyConcepts.length > 0) {
        lines.push(`- **Conceptos clave:** ${sc.keyConcepts.join(' | ')}`);
      }
      lines.push('');
    });
  }

  return lines.join('\n');
}

export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export function buildProgressCsv(students: StudentProfile[]): string {
  const headers = [
    'Estudiante',
    'Paralelo',
    'Historias_Completadas',
    'Porcentaje_Curso',
    'Escenas_Leidas',
    'Precision_Cuestionarios_%',
    'Juegos_Completados',
    'Reliquias_Unidas',
    'Fragmentos_Totales',
    'Ultima_Actividad',
  ];
  const totalStories = ALL_STORIES.length;
  const rows = students.map((st) => {
    const pct = Math.round((st.completedStoryIds.length / totalStories) * 100);
    const quizAcc = computeStudentQuizAccuracy(st);
    const relicCount = (st.unlockedRelics ?? []).length;
    const fragCount = Object.values(st.relicFragments ?? {}).reduce(
      (sum, arr) => sum + arr.length,
      0
    );
    return [
      `"${st.name.replace(/"/g, '""')}"`,
      `"${st.parallel}"`,
      st.completedStoryIds.length,
      pct,
      st.scenesReadIds.length,
      quizAcc ?? '',
      st.gameResults.length,
      relicCount,
      fragCount,
      st.lastActiveAt,
    ].join(',');
  });
  return [headers.join(','), ...rows].join('\n');
}

export function sortHistoryNewestFirst(events: ProgressHistoryEvent[]): ProgressHistoryEvent[] {
  return [...events].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
}
