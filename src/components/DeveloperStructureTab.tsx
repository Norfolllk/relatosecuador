import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ChevronDown,
  ChevronRight,
  Database,
  FileCode2,
  FileJson,
  Folder,
  FolderOpen,
  Layers,
  Search,
  Server,
  ShieldCheck,
} from 'lucide-react';

type RoleTag = 'estudiante' | 'profesor' | 'desarrollador' | 'compartido';

interface TreeNode {
  id: string;
  name: string;
  path: string;
  kind: 'folder' | 'file';
  description: string;
  roles: RoleTag[];
  countLabel?: string;
  storageKey?: string;
  children?: TreeNode[];
}

interface DeveloperStructureTabProps {
  storiesCount: number;
  storyOverridesCount: number;
  glossaryOverridesCount: number;
  videoOverridesCount: number;
  gamesCount: number;
  studentsCount?: number;
  quizzesCount?: number;
  quizSubmissionsCount?: number;
  arcsSubmissionsCount?: number;
}

const ROLE_META: Record<RoleTag, { label: string; badgeClass: string }> = {
  estudiante: {
    label: 'Estudiante',
    badgeClass: 'bg-sky-50 text-sky-900 border-sky-200',
  },
  profesor: {
    label: 'Profesor',
    badgeClass: 'bg-emerald-50 text-emerald-900 border-emerald-200',
  },
  desarrollador: {
    label: 'Desarrollador',
    badgeClass: 'bg-amber-50 text-amber-900 border-amber-200',
  },
  compartido: {
    label: 'Compartido / Config',
    badgeClass: 'bg-stone-100 text-stone-800 border-stone-200',
  },
};

const PROJECT_TREE: TreeNode[] = [
  {
    id: 'root-config',
    name: 'Configuración y backend',
    path: '/',
    kind: 'folder',
    description: 'Punto de entrada Express + Vite, proxy de APIs y configuración de compilación y despliegue.',
    roles: ['compartido', 'desarrollador'],
    countLabel: '9 archivos',
    children: [
      {
        id: 'server-ts',
        name: 'server.ts',
        path: 'server.ts',
        kind: 'file',
        description:
          'Servidor Express en puerto 3000 con middlewares de Vite en desarrollo. Monta las rutas modularizadas desde server/ (/api/health, /api/mediateca, /api/faltantes, /api/map3d-saved y /api/scene3d/analyze).',
        roles: ['compartido', 'desarrollador'],
      },
      {
        id: 'server-dir',
        name: 'server/',
        path: 'server/',
        kind: 'folder',
        description:
          'Arquitectura modular del backend Express separada en config/, middleware/, routes/ y services/.',
        roles: ['desarrollador'],
        countLabel: '10 archivos',
        children: [
          {
            id: 'server-index',
            name: 'index.ts',
            path: 'server/index.ts',
            kind: 'file',
            description: 'Registra todos los routers bajo /api con cabeceras de seguridad y respuesta 404 JSON.',
            roles: ['desarrollador'],
          },
          {
            id: 'server-env',
            name: 'config/env.ts',
            path: 'server/config/env.ts',
            kind: 'file',
            description: 'Variables de entorno tipadas, rutas absolutas y límites de tamaño para el servidor.',
            roles: ['desarrollador'],
          },
          {
            id: 'server-security',
            name: 'middleware/security.ts',
            path: 'server/middleware/security.ts',
            kind: 'file',
            description: 'Validación de rutas seguras, saneamiento de nombres de archivo, verificación de origen y cabeceras HTTP.',
            roles: ['desarrollador'],
          },
          {
            id: 'server-map3d-service',
            name: 'services/map3dStorage.ts',
            path: 'server/services/map3dStorage.ts',
            kind: 'file',
            description: 'Persistencia atómica en disco para el mapa HTML 3D guardado.',
            roles: ['desarrollador'],
          },
          {
            id: 'server-mediateca-service',
            name: 'services/mediatecaService.ts',
            path: 'server/services/mediatecaService.ts',
            kind: 'file',
            description: 'Carga en caché de manifest.json y verificación de archivos faltantes en mediateca.',
            roles: ['desarrollador'],
          },
          {
            id: 'server-route-health',
            name: 'routes/health.ts',
            path: 'server/routes/health.ts',
            kind: 'file',
            description: 'Endpoint GET /api/health con estado del servidor e integraciones configuradas.',
            roles: ['desarrollador'],
          },
          {
            id: 'server-route-mapa3d-manifest',
            name: 'routes/mapa3d.ts',
            path: 'server/routes/mapa3d.ts',
            kind: 'file',
            description: 'Endpoint GET /api/mapa-3d/manifest con catálogo de bundles, láminas y colecciones Firestore del Mapa 3D.',
            roles: ['desarrollador'],
          },
          {
            id: 'server-route-galeria-manifest',
            name: 'routes/galeria.ts',
            path: 'server/routes/galeria.ts',
            kind: 'file',
            description: 'Endpoint GET /api/galeria/manifest con búsqueda, filtro por colección y paginación para la Galería editorial 16:9.',
            roles: ['desarrollador'],
          },
          {
            id: 'server-route-mediateca',
            name: 'routes/mediateca.ts',
            path: 'server/routes/mediateca.ts',
            kind: 'file',
            description: 'Endpoint GET /api/mediateca con búsqueda, filtro por colección y paginación.',
            roles: ['desarrollador'],
          },
          {
            id: 'server-route-faltantes',
            name: 'routes/faltantes.ts',
            path: 'server/routes/faltantes.ts',
            kind: 'file',
            description: 'Endpoint GET /api/faltantes que analiza notas del libro y audita archivos de la mediateca.',
            roles: ['desarrollador'],
          },
          {
            id: 'server-route-map3d',
            name: 'routes/map3dSaved.ts',
            path: 'server/routes/map3dSaved.ts',
            kind: 'file',
            description: 'Endpoints GET/POST/DELETE /api/map3d-saved protegidos por verificación de mismo origen.',
            roles: ['desarrollador'],
          },
          {
            id: 'server-route-scene3d',
            name: 'routes/scene3d.ts',
            path: 'server/routes/scene3d.ts',
            kind: 'file',
            description: 'Endpoint POST /api/scene3d/analyze que delega en scene3dAnalyze.ts.',
            roles: ['desarrollador'],
          },
        ],
      },
      {
        id: 'scene3d-analyze',
        name: 'scene3dAnalyze.ts',
        path: 'scene3dAnalyze.ts',
        kind: 'file',
        description: 'Módulo de servidor para el análisis de escenas 3D consumido desde el endpoint /api/scene3d/analyze.',
        roles: ['desarrollador'],
      },
      {
        id: 'index-html',
        name: 'index.html',
        path: 'index.html',
        kind: 'file',
        description: 'Documento HTML raíz que carga fuentes y monta React sobre #root.',
        roles: ['compartido'],
      },
      {
        id: 'package-json',
        name: 'package.json',
        path: 'package.json',
        kind: 'file',
        description: 'Dependencias (React 19, Vite 8, Tailwind 4, Recharts, Three.js, MapLibre, @vercel/blob) y scripts dev/build/start/lint.',
        roles: ['compartido'],
      },
      {
        id: 'vite-config',
        name: 'vite.config.ts',
        path: 'vite.config.ts',
        kind: 'file',
        description: 'Configuración de Vite con plugin React, Tailwind CSS v4 y reglas de watch/HMR.',
        roles: ['compartido'],
      },
      {
        id: 'tsconfig',
        name: 'tsconfig.json',
        path: 'tsconfig.json',
        kind: 'file',
        description: 'Configuración TypeScript para verificación estricta con tsc --noEmit.',
        roles: ['compartido'],
      },
      {
        id: 'vercel-json',
        name: 'vercel.json',
        path: 'vercel.json',
        kind: 'file',
        description: 'Configuración de despliegue y enrutamiento estático/serverless.',
        roles: ['compartido'],
      },
    ],
  },
  {
    id: 'src-core',
    name: 'src/',
    path: 'src/',
    kind: 'folder',
    description: 'Código fuente principal de la aplicación React (502 archivos incluyendo assets internos).',
    roles: ['compartido', 'estudiante', 'profesor', 'desarrollador'],
    countLabel: '502 archivos',
    children: [
      {
        id: 'app-tsx',
        name: 'App.tsx',
        path: 'src/App.tsx',
        kind: 'file',
        description:
          'Orquestador central que conecta los 3 perfiles (Estudiante, Profesor y Desarrollador), sincroniza localStorage entre pestañas y gestiona navegación, historias, juegos, cuestionarios y respaldos JSON.',
        roles: ['compartido', 'estudiante', 'profesor', 'desarrollador'],
        storageKey: 'relatos-ecuador-5egb-studio-v2 + relatos-ecuador-assessments-v1',
      },
      {
        id: 'main-tsx',
        name: 'main.tsx',
        path: 'src/main.tsx',
        kind: 'file',
        description: 'Monta el componente raíz <App /> e importa los estilos globales.',
        roles: ['compartido'],
      },
      {
        id: 'index-css',
        name: 'index.css',
        path: 'src/index.css',
        kind: 'file',
        description: 'Estilos globales con Tailwind CSS v4, tokens tipográficos y animaciones storybook.',
        roles: ['compartido'],
      },
      {
        id: 'components',
        name: 'components/',
        path: 'src/components/',
        kind: 'folder',
        description: 'Vistas modulares separadas por rol, lectores interactivos, mapas, galerías y 28 componentes de juegos.',
        roles: ['estudiante', 'profesor', 'desarrollador'],
        countLabel: '73 archivos',
        children: [
          {
            id: 'comp-student',
            name: 'Vistas de Estudiante',
            path: 'src/components/Student*',
            kind: 'folder',
            description: 'Flujo completo del estudiante: ruta de aprendizaje, mapa de mundos, lector de historias, juegos, cuestionarios y progreso.',
            roles: ['estudiante'],
            children: [
              {
                id: 'student-path',
                name: 'StudentLearningPathView.tsx',
                path: 'src/components/StudentLearningPathView.tsx',
                kind: 'file',
                description: 'Ruta del Aprendizaje (tarjeta compacta + vista mapa/lista jerárquica Unidad → Capítulo → Tema → Subtema).',
                roles: ['estudiante'],
              },
              {
                id: 'ecuador-world-map',
                name: 'EcuadorWorldMap.tsx',
                path: 'src/components/EcuadorWorldMap.tsx',
                kind: 'file',
                description: 'Mapa interactivo por mundos (U3–U6) con menús desplegables, repisa de reliquias y acceso al cuestionario de unidad.',
                roles: ['estudiante'],
              },
              {
                id: 'story-reader',
                name: 'StoryReader.tsx',
                path: 'src/components/StoryReader.tsx',
                kind: 'file',
                description: 'Lector ilustrado con narración, conceptos clave, minicuestionario por escena, video y acceso al cuestionario final.',
                roles: ['estudiante'],
              },
              {
                id: 'student-assessments',
                name: 'StudentAssessmentsView.tsx',
                path: 'src/components/StudentAssessmentsView.tsx',
                kind: 'file',
                description: 'Pretest (Anexo E), Postest (Anexo I), cierres de unidad y encuesta motivacional ARCS de 12 ítems (Anexo D).',
                roles: ['estudiante'],
                storageKey: 'relatos-ecuador-assessments-v1',
              },
              {
                id: 'student-games',
                name: 'StudentGamesView.tsx + games/',
                path: 'src/components/games/',
                kind: 'file',
                description: 'Catálogo de juegos y 28 módulos interactivos por tema (trivia, emparejar, secuencia y retos).',
                roles: ['estudiante', 'desarrollador'],
              },
              {
                id: 'characters-glossary',
                name: 'CharactersGlossaryView.tsx',
                path: 'src/components/CharactersGlossaryView.tsx',
                kind: 'file',
                description: 'Glosario ilustrado de personajes y términos; refleja imágenes actualizadas por el Desarrollador.',
                roles: ['estudiante', 'desarrollador'],
              },
              {
                id: 'relic-mural',
                name: 'RelicMuralGallery.tsx + StudentProgressExtras.tsx',
                path: 'src/components/RelicMuralGallery.tsx',
                kind: 'file',
                description: 'Mural de reliquias por unidad, histórico del estudiante, encuesta rápida y exportación.',
                roles: ['estudiante'],
              },
            ],
          },
          {
            id: 'comp-teacher',
            name: 'Vistas de Profesor',
            path: 'src/components/Teacher*',
            kind: 'folder',
            description: 'Panel docente, indicadores de cohorte, gestión de estudiantes, cuestionarios, fichas y herramientas diarias.',
            roles: ['profesor'],
            children: [
              {
                id: 'teacher-dashboard',
                name: 'TeacherDashboardView.tsx',
                path: 'src/components/TeacherDashboardView.tsx',
                kind: 'file',
                description: 'Control central docente: indicadores, estudiantes, progresos, juegos, reliquias, currículo, mapa, cuestionarios, fichas e histórico.',
                roles: ['profesor'],
              },
              {
                id: 'teacher-exec',
                name: 'TeacherExecutiveDashboard.tsx',
                path: 'src/components/TeacherExecutiveDashboard.tsx',
                kind: 'file',
                description: 'Resumen ejecutivo con KPIs globales, comparativa de unidades y alertas de desempeño.',
                roles: ['profesor'],
              },
              {
                id: 'teacher-assessments',
                name: 'TeacherAssessmentsPanel.tsx',
                path: 'src/components/TeacherAssessmentsPanel.tsx',
                kind: 'file',
                description: 'CRUD de cuestionarios e ítems ARCS, estadísticas live vs Anexo K (n=35), consolidado Anexo J CSV y fichas Anexo F/G.',
                roles: ['profesor', 'estudiante'],
                storageKey: 'relatos-ecuador-assessments-v1',
              },
              {
                id: 'teacher-daily',
                name: 'TeacherDailyTools.tsx',
                path: 'src/components/TeacherDailyTools.tsx',
                kind: 'file',
                description: 'Herramientas diarias del docente: hoy, asistencia, calificaciones, tareas, observaciones, planificación y comunicados.',
                roles: ['profesor'],
                storageKey: 'relatos-docente',
              },
            ],
          },
          {
            id: 'comp-dev',
            name: 'Vistas de Desarrollador',
            path: 'src/components/Developer*',
            kind: 'folder',
            description: 'Estudio editorial y técnico para editar guiones, videos, juegos, cobertura visual, mediateca, documentos y estructura.',
            roles: ['desarrollador'],
            children: [
              {
                id: 'dev-studio',
                name: 'DeveloperStudioView.tsx',
                path: 'src/components/DeveloperStudioView.tsx',
                kind: 'file',
                description: 'Panel principal con pestañas para guion e imágenes, estudio de video, creador de juegos, cobertura, atlas, mapa 3D, mediateca, respaldo y documentos.',
                roles: ['desarrollador'],
              },
              {
                id: 'dev-timeline',
                name: 'DeveloperTimelineMapTab.tsx',
                path: 'src/components/DeveloperTimelineMapTab.tsx',
                kind: 'file',
                description: 'Atlas interactivo, línea de tiempo y contenedor del mapa 3D (/assets/mapa-3d/index.html).',
                roles: ['desarrollador', 'profesor', 'estudiante'],
              },
              {
                id: 'dev-atlas',
                name: 'DeveloperAtlasTab.tsx',
                path: 'src/components/DeveloperAtlasTab.tsx',
                kind: 'file',
                description: 'Gestor visual de culturas, lugares y vistas de Atlas 122.',
                roles: ['desarrollador'],
              },
              {
                id: 'dev-docs',
                name: 'DeveloperReferenceDocsTab.tsx',
                path: 'src/components/DeveloperReferenceDocsTab.tsx',
                kind: 'file',
                description: 'Biblioteca de documentos de referencia, HTMLs autónomos y guías del proyecto.',
                roles: ['desarrollador'],
              },
              {
                id: 'dev-media',
                name: 'DeveloperMediaTools.tsx + DeveloperMediatecaTab.tsx',
                path: 'src/components/DeveloperMediaTools.tsx',
                kind: 'file',
                description: 'Explorador de mediateca, diagnóstico de recursos faltantes, registro de cambios y utilidades de respaldo.',
                roles: ['desarrollador'],
              },
              {
                id: 'dev-structure',
                name: 'DeveloperStructureTab.tsx',
                path: 'src/components/DeveloperStructureTab.tsx',
                kind: 'file',
                description: 'Esta misma vista: árbol interactivo del repositorio, flujo de sincronización entre perfiles y métricas vivas.',
                roles: ['desarrollador'],
              },
            ],
          },
        ],
      },
      {
        id: 'data',
        name: 'data/',
        path: 'src/data/',
        kind: 'folder',
        description: 'Currículo, historias (U3–U6), glosario, juegos base, galerías, cuestionarios por defecto y metadatos de documentos.',
        roles: ['compartido'],
        countLabel: '32 archivos',
        children: [
          {
            id: 'data-curriculum',
            name: 'curriculum.ts + storiesUnit3..6.ts',
            path: 'src/data/curriculum.ts',
            kind: 'file',
            description: 'Definición oficial de las Unidades 3, 4, 5 y 6 (18 historias y 90 escenas base de 5.º EGB).',
            roles: ['compartido', 'estudiante', 'profesor', 'desarrollador'],
          },
          {
            id: 'data-assessments',
            name: 'defaultAssessments.ts',
            path: 'src/data/defaultAssessments.ts',
            kind: 'file',
            description: 'Banco base Pretest (Anexo E), Postest (Anexo I), cierres de unidad, ARCS (Anexo D) y referencia Anexo K (n=35).',
            roles: ['estudiante', 'profesor'],
          },
          {
            id: 'data-games',
            name: 'defaultGames.ts + topicGamesData.ts',
            path: 'src/data/defaultGames.ts',
            kind: 'file',
            description: 'Juegos base editables por el Desarrollador y retos curriculares por tema.',
            roles: ['estudiante', 'profesor', 'desarrollador'],
          },
          {
            id: 'data-atlas',
            name: 'timelineAtlasBaseData.ts + developerAtlasData.ts',
            path: 'src/data/timelineAtlasBaseData.ts',
            kind: 'file',
            description: 'Coordenadas, fichas y metadatos culturales para el mapa y la línea de tiempo.',
            roles: ['estudiante', 'profesor', 'desarrollador'],
          },
          {
            id: 'data-refdocs',
            name: 'referenceDocs.ts',
            path: 'src/data/referenceDocs.ts',
            kind: 'file',
            description: 'Catálogo de archivos de referencia y guías listadas en la pestaña Documentos.',
            roles: ['desarrollador'],
          },
        ],
      },
      {
        id: 'types',
        name: 'types/',
        path: 'src/types/',
        kind: 'folder',
        description: 'Contratos TypeScript compartidos entre vistas, stores y utilidades.',
        roles: ['compartido'],
        countLabel: '4 archivos',
        children: [
          {
            id: 'type-studio',
            name: 'studio.ts',
            path: 'src/types/studio.ts',
            kind: 'file',
            description: 'Tipos de StudentProfile, StudioState, StoryOverride, SceneVideoOverride y CustomGame.',
            roles: ['compartido'],
          },
          {
            id: 'type-assessments',
            name: 'assessments.ts',
            path: 'src/types/assessments.ts',
            kind: 'file',
            description: 'Tipos de AcademicQuiz, ArcsItem, QuizSubmission, ArcsSubmission, ObservationRecord y LudicSessionRecord.',
            roles: ['estudiante', 'profesor'],
          },
          {
            id: 'type-curriculum',
            name: 'curriculum.ts + topicGames.ts',
            path: 'src/types/curriculum.ts',
            kind: 'file',
            description: 'Tipos de unidades, capítulos, historias, escenas, personajes y juegos temáticos.',
            roles: ['compartido'],
          },
        ],
      },
      {
        id: 'utils',
        name: 'utils/',
        path: 'src/utils/',
        kind: 'folder',
        description: 'Persistencia en localStorage, aplicación de overrides, exportaciones CSV/ZIP/HTML y utilidades 3D.',
        roles: ['compartido'],
        countLabel: '17 archivos',
        children: [
          {
            id: 'util-studio-store',
            name: 'studioStore.ts',
            path: 'src/utils/studioStore.ts',
            kind: 'file',
            description: 'Carga/guarda StudioState (incluyendo storyOverrides, glossaryImageOverrides, sceneVideoOverrides y customGames) y genera CSV/MD.',
            roles: ['compartido', 'estudiante', 'profesor', 'desarrollador'],
            storageKey: 'relatos-ecuador-5egb-studio-v2',
          },
          {
            id: 'util-assessment-store',
            name: 'assessmentStore.ts',
            path: 'src/utils/assessmentStore.ts',
            kind: 'file',
            description: 'Persistencia de cuestionarios, ARCS, intentos, observaciones, sesiones ERCA y exportación CSV Anexo J.',
            roles: ['estudiante', 'profesor'],
            storageKey: 'relatos-ecuador-assessments-v1',
          },
          {
            id: 'util-map3d',
            name: 'map3DSource.ts + customMap3DStorage.ts',
            path: 'src/utils/map3DSource.ts',
            kind: 'file',
            description: 'Resuelve la URL activa del mapa 3D (/assets/mapa-3d/index.html o HTML guardado).',
            roles: ['desarrollador', 'estudiante', 'profesor'],
          },
          {
            id: 'util-atlas-3d',
            name: 'atlasScene3DStore.ts + exportAtlasHtml.ts',
            path: 'src/utils/atlasScene3DStore.ts',
            kind: 'file',
            description: 'Almacén local de escenas 3D personalizadas y exportación HTML del atlas.',
            roles: ['desarrollador'],
            storageKey: 'ecuador_atlas_3d_scenes_v1',
          },
          {
            id: 'util-section-cloud-sync',
            name: 'sectionCollectionsSync.ts',
            path: 'src/utils/sectionCollectionsSync.ts',
            kind: 'file',
            description: 'Sincronización en tiempo real con colecciones independientes de Firestore: map3dScenes, timelineMapMeta, map3dMedia, galleryItems y mediatecaItems.',
            roles: ['compartido', 'desarrollador'],
          },
        ],
      },
      {
        id: 'src-assets',
        name: 'assets/',
        path: 'src/assets/',
        kind: 'folder',
        description: 'Imágenes estáticas empaquetadas directamente por Vite.',
        roles: ['compartido'],
        countLabel: '372 archivos',
      },
    ],
  },
  {
    id: 'public-dir',
    name: 'public/',
    path: 'public/',
    kind: 'folder',
    description: 'Recursos servidos directamente en raíz (mediateca, mapa 3D compilado, anexos y descargas).',
    roles: ['compartido', 'desarrollador'],
    countLabel: '1079 archivos',
    children: [
      {
        id: 'pub-mapa-3d',
        name: 'assets/mapa-3d/',
        path: 'public/assets/mapa-3d/',
        kind: 'folder',
        description: 'Mapa 3D independiente al mismo nivel que mediateca/ y galeria/. Incluye index.html, manifest.json, README.md y assets/.',
        roles: ['desarrollador', 'estudiante', 'profesor'],
        countLabel: '17 archivos',
      },
      {
        id: 'pub-galeria',
        name: 'assets/galeria/',
        path: 'public/assets/galeria/',
        kind: 'folder',
        description: 'Galería editorial 16:9 · Archivo Origen independiente al mismo nivel que mediateca/ y mapa-3d/. Incluye index.html, manifest.json, README.md, assets/ y 484 imágenes.',
        roles: ['desarrollador', 'compartido'],
        countLabel: '489 archivos',
      },
      {
        id: 'pub-mediateca',
        name: 'assets/mediateca/',
        path: 'public/assets/mediateca/',
        kind: 'folder',
        description: 'Colección de imágenes y manifest.json consumidos por la pestaña Mediateca y el endpoint /api/mediateca.',
        roles: ['desarrollador', 'compartido'],
        countLabel: '469 archivos',
      },
      {
        id: 'pub-aistudio',
        name: 'assets/aistudio/',
        path: 'public/assets/aistudio/',
        kind: 'folder',
        description: 'Anexos Markdown/PDF/HTML de referencia y vistas sueltas (.jpg) consumidas por las escenas del atlas y el Mapa 3D.',
        roles: ['desarrollador', 'estudiante', 'profesor'],
      },
      {
        id: 'pub-downloads',
        name: 'downloads/narracion-escenas-relatos-ecuador.md',
        path: 'public/downloads/narracion-escenas-relatos-ecuador.md',
        kind: 'file',
        description: 'Guion descargable de narraciones de escenas para respaldo editorial.',
        roles: ['desarrollador', 'profesor'],
      },
    ],
  },
];

const SYNC_FLOWS: {
  source: string;
  target: string;
  mechanism: string;
  detail: string;
}[] = [
  {
    source: 'Desarrollador (Guion / Video / Glosario)',
    target: 'Estudiante y Profesor',
    mechanism: 'studioStore · localStorage',
    detail:
      'Los cambios de textos, portadas, conceptos clave, imágenes de glosario y videos se guardan en storyOverrides, glossaryImageOverrides y sceneVideoOverrides; persisten al recargar y se sincronizan entre pestañas.',
  },
  {
    source: 'Desarrollador (Creador de juegos)',
    target: 'Estudiante (Juegos) y Profesor (Juegos)',
    mechanism: 'studio.customGames',
    detail:
      'Crear, editar o eliminar un juego actualiza al instante el catálogo jugable y el conteo en los tres perfiles.',
  },
  {
    source: 'Estudiante (Historias / Retos / Cuestionarios)',
    target: 'Profesor (Dashboard / Estudiantes / Histórico / Cuestionarios)',
    mechanism: 'studioStore + assessmentStore',
    detail:
      'Lecturas, reliquias, minicuestionarios, juegos, cuestionarios de unidad y encuestas ARCS quedan registrados en el perfil activo y alimentan los reportes e indicadores docentes.',
  },
  {
    source: 'Profesor (Cuestionarios / Nuevo estudiante)',
    target: 'Estudiante (Cuestionarios / Selector de perfil)',
    mechanism: 'assessmentStore + studio.students',
    detail:
      'Editar, añadir o eliminar preguntas e ítems ARCS se refleja de inmediato en Estudiante > Cuestionarios. Los nuevos estudiantes quedan disponibles para iniciar sesión y registrar progreso.',
  },
  {
    source: 'Desarrollador (Mapa 3D / Galería / Mediateca)',
    target: 'Firestore (colecciones independientes)',
    mechanism: 'map3dScenes · timelineMapMeta · map3dMedia · galleryItems · mediatecaItems',
    detail:
      'Cada sección visual y espacial posee su propia colección en Firestore (sin binarios base64 ni HTML crudo) con reglas por rol y lectura restringida a registros publicados para usuarios no administradores.',
  },
  {
    source: 'Desarrollador (Respaldo JSON)',
    target: 'Todo el ecosistema',
    mechanism: 'Exportar / Importar JSON completo',
    detail:
      'El respaldo JSON ahora incluye tanto StudioState (estudiantes, overrides y juegos) como AssessmentState (cuestionarios, ARCS, intentos, observaciones y sesiones ERCA).',
  },
];

function nodeMatches(node: TreeNode, query: string, roleFilter: RoleTag | 'all'): boolean {
  const roleOk = roleFilter === 'all' || node.roles.includes(roleFilter);
  const q = query.trim().toLowerCase();
  const textOk =
    !q ||
    `${node.name} ${node.path} ${node.description} ${node.storageKey ?? ''}`
      .toLowerCase()
      .includes(q);
  if (roleOk && textOk) return true;
  if (node.children) {
    return node.children.some((c) => nodeMatches(c, query, roleFilter));
  }
  return false;
}

export const DeveloperStructureTab: React.FC<DeveloperStructureTabProps> = ({
  storiesCount,
  storyOverridesCount,
  glossaryOverridesCount,
  videoOverridesCount,
  gamesCount,
  studentsCount = 0,
  quizzesCount = 0,
  quizSubmissionsCount = 0,
  arcsSubmissionsCount = 0,
}) => {
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<RoleTag | 'all'>('all');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    'root-config': true,
    'src-core': true,
    components: true,
    'comp-student': true,
    'comp-teacher': true,
    'comp-dev': true,
    data: false,
    types: false,
    utils: false,
    'public-dir': false,
  });
  const [selectedId, setSelectedId] = useState<string>('app-tsx');

  const allNodesMap = useMemo(() => {
    const map = new Map<string, TreeNode>();
    const visit = (nodes: TreeNode[]) => {
      for (const n of nodes) {
        map.set(n.id, n);
        if (n.children) visit(n.children);
      }
    };
    visit(PROJECT_TREE);
    return map;
  }, []);

  const selectedNode = allNodesMap.get(selectedId) ?? allNodesMap.get('app-tsx') ?? PROJECT_TREE[0];

  const filteredTree = useMemo(
    () => PROJECT_TREE.filter((n) => nodeMatches(n, query, roleFilter)),
    [query, roleFilter]
  );

  const toggleFolder = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderNode = (node: TreeNode, depth: number): React.ReactNode => {
    if (!nodeMatches(node, query, roleFilter)) return null;
    const isFolder = node.kind === 'folder';
    const isOpen = query.trim().length > 0 || roleFilter !== 'all' ? true : Boolean(expanded[node.id]);
    const isSelected = selectedNode?.id === node.id;

    return (
      <div key={node.id}>
        <button
          type="button"
          onClick={() => {
            setSelectedId(node.id);
            if (isFolder) toggleFolder(node.id);
          }}
          style={{ paddingLeft: `${depth * 16 + 10}px` }}
          className={`w-full pr-3 py-2 flex items-center justify-between gap-2 text-left rounded-lg text-xs transition-colors cursor-pointer ${
            isSelected
              ? 'bg-amber-100/80 text-stone-950 font-semibold border border-amber-300'
              : 'hover:bg-stone-100 text-stone-800 border border-transparent'
          }`}
        >
          <span className="inline-flex items-center gap-1.5 min-w-0">
            {isFolder ? (
              <>
                {isOpen ? (
                  <ChevronDown className="w-3.5 h-3.5 text-stone-500 shrink-0" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-stone-500 shrink-0" />
                )}
                {isOpen ? (
                  <FolderOpen className="w-4 h-4 text-amber-700 shrink-0" />
                ) : (
                  <Folder className="w-4 h-4 text-amber-700 shrink-0" />
                )}
              </>
            ) : (
              <>
                <span className="w-3.5 shrink-0" />
                <FileCode2 className="w-3.5 h-3.5 text-sky-700 shrink-0" />
              </>
            )}
            <span className="truncate font-mono">{node.name}</span>
          </span>
          {node.countLabel && (
            <span className="text-[10px] font-mono text-stone-500 shrink-0">
              {node.countLabel}
            </span>
          )}
        </button>
        {isFolder && isOpen && node.children && (
          <div className="space-y-0.5 mt-0.5">
            {node.children.map((child) => renderNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Live Overview Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-white border border-stone-200 p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span>Arquitectura fuente</span>
            <Layers className="w-4 h-4 text-amber-800" />
          </div>
          <div className="font-mono text-2xl font-bold text-stone-900 tabular-nums">502</div>
          <div className="text-[11px] text-stone-500">73 comp. · 32 data · 17 utils · 4 types</div>
        </div>

        <div className="rounded-2xl bg-white border border-stone-200 p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span>Ediciones vivas (Dev)</span>
            <FileJson className="w-4 h-4 text-sky-700" />
          </div>
          <div className="font-mono text-2xl font-bold text-stone-900 tabular-nums">
            {storyOverridesCount + glossaryOverridesCount + videoOverridesCount}
          </div>
          <div className="text-[11px] text-stone-500">
            {storyOverridesCount} guion · {glossaryOverridesCount} glos. · {videoOverridesCount} video
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-stone-200 p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span>Estudiantes y juegos</span>
            <Database className="w-4 h-4 text-emerald-700" />
          </div>
          <div className="font-mono text-2xl font-bold text-stone-900 tabular-nums">
            {studentsCount} / {gamesCount}
          </div>
          <div className="text-[11px] text-stone-500">
            {storiesCount} historias base sincronizadas
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-stone-200 p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span>Cuestionarios y envíos</span>
            <ShieldCheck className="w-4 h-4 text-amber-700" />
          </div>
          <div className="font-mono text-2xl font-bold text-stone-900 tabular-nums">
            {quizzesCount}
          </div>
          <div className="text-[11px] text-stone-500">
            {quizSubmissionsCount} pruebas · {arcsSubmissionsCount} ARCS
          </div>
        </div>
      </div>

      {/* Interactive File Tree + Module Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-2xl bg-white border border-stone-200 p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-stone-900">
                Estructura del proyecto
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Explora carpetas, módulos y contratos compartidos entre los tres perfiles.
              </p>
            </div>
            <div className="relative w-full sm:w-56">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar archivo o ruta..."
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-stone-200 bg-[#FAF9F6] focus:outline-none focus:border-amber-700"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['all', 'estudiante', 'profesor', 'desarrollador', 'compartido'] as const).map(
              (tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setRoleFilter(tag)}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg border transition-colors cursor-pointer ${
                    roleFilter === tag
                      ? 'bg-stone-900 text-white border-stone-900'
                      : 'bg-[#FAF9F6] text-stone-700 border-stone-200 hover:border-amber-700'
                  }`}
                >
                  {tag === 'all' ? 'Todos los roles' : ROLE_META[tag].label}
                </button>
              )
            )}
          </div>

          <div className="max-h-[520px] overflow-y-auto pr-1 space-y-0.5 border-t border-stone-100 pt-3">
            {filteredTree.length === 0 ? (
              <p className="text-xs text-stone-500 py-6 text-center">
                No se encontraron archivos que coincidan con el filtro.
              </p>
            ) : (
              filteredTree.map((node) => renderNode(node, 0))
            )}
          </div>
        </div>

        {/* Selected Node Details */}
        <div className="space-y-4">
          <div className="rounded-2xl bg-white border border-stone-200 p-5 space-y-3">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-amber-800">
              Detalle del elemento
            </div>
            <div className="font-mono text-sm font-bold text-stone-900 break-all">
              {selectedNode.path}
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">
              {selectedNode.description}
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {selectedNode.roles.map((r) => (
                <span
                  key={r}
                  className={`px-2 py-0.5 text-[10.5px] font-semibold rounded-md border ${ROLE_META[r].badgeClass}`}
                >
                  {ROLE_META[r].label}
                </span>
              ))}
            </div>
            {selectedNode.storageKey && (
              <div className="rounded-xl bg-[#FAF7F0] border border-amber-200 p-2.5 text-[11px]">
                <div className="font-semibold text-amber-900">Persistencia localStorage</div>
                <div className="font-mono text-stone-700 mt-0.5 break-all">
                  {selectedNode.storageKey}
                </div>
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-white border border-stone-200 p-5 space-y-2.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-900">
              <Server className="w-4 h-4 text-sky-700" />
              <span>Rutas del servidor Express</span>
            </div>
            <ul className="space-y-1.5 text-[11px] font-mono text-stone-700">
              <li>GET /api/health</li>
              <li>GET /api/mediateca</li>
              <li>GET /api/faltantes</li>
              <li>GET/POST/DELETE /api/map3d-saved</li>
              <li>POST /api/scene3d/analyze</li>
            </ul>
            <p className="text-[11px] text-stone-500 pt-1">
              Claves activas en cliente: <code className="font-mono">relatos-ecuador-5egb-studio-v2</code>,{' '}
              <code className="font-mono">relatos-ecuador-assessments-v1</code>,{' '}
              <code className="font-mono">relatos-docente</code>,{' '}
              <code className="font-mono">ecuador_atlas_3d_scenes_v1</code> y{' '}
              <code className="font-mono">relatos-ecuador-games-muted</code>.
            </p>
          </div>
        </div>
      </div>

      {/* Cross-role Interconnection Matrix */}
      <div className="rounded-2xl bg-white border border-stone-200 p-5 space-y-4">
        <div className="flex items-center gap-2">
          <ArrowLeftRight className="w-4 h-4 text-amber-800" />
          <h3 className="text-base font-bold text-stone-900">
            Interconexión y persistencia entre perfiles
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-stone-200 text-stone-500">
                <th className="py-2 pr-3 font-semibold">Origen</th>
                <th className="py-2 pr-3 font-semibold">Impacta en</th>
                <th className="py-2 pr-3 font-semibold">Canal / clave</th>
                <th className="py-2 font-semibold">Comportamiento verificado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {SYNC_FLOWS.map((flow) => (
                <tr key={flow.source}>
                  <td className="py-2.5 pr-3 font-semibold text-stone-900 whitespace-nowrap">
                    {flow.source}
                  </td>
                  <td className="py-2.5 pr-3 text-stone-700 whitespace-nowrap">
                    {flow.target}
                  </td>
                  <td className="py-2.5 pr-3 font-mono text-[11px] text-amber-900 whitespace-nowrap">
                    {flow.mechanism}
                  </td>
                  <td className="py-2.5 text-stone-600">{flow.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
