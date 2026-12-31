import dns from 'node:dns/promises';
import net from 'node:net';
import { GoogleGenAI } from '@google/genai';
import type { Request, Response } from 'express';

const MAX_IMAGES = 4;
const MAX_IMAGE_BYTES = 6 * 1024 * 1024;
const FETCH_TIMEOUT_MS = 8000;

const ALLOWED_TREE_STYLES = ['jungle', 'palm', 'cloud', 'dry', 'pine', 'cactus', 'mangrove', 'frailejon'] as const;
const ALLOWED_HOUSE_STYLES = [
  'bohio',
  'valdivia_oval',
  'stilt',
  'maloca',
  'shuar_hea',
  'inca_stone',
  'tambo',
  'colonial',
  'adobe',
  'modern',
  'school',
] as const;
const ALLOWED_STRUCTURE_KINDS = [
  ...ALLOWED_HOUSE_STYLES,
  'platform',
  'pillar',
  'arch',
  'pyramid_step',
  'wall',
  'rock',
] as const;
const ALLOWED_FIGURE_ROLES = [
  'inca_noble',
  'inca_farmer',
  'chasqui',
  'amazonian',
  'guarani',
  'andean_villager',
  'montubio',
  'preceramic_villager',
  'potter',
  'weaver',
  'paleontologist',
  'lucy_silhouette',
  'delegate',
  'ranger',
  'traveler',
  'firefighter',
  'engineer',
] as const;
const ALLOWED_ANIMAL_STYLES = ['llama', 'tortoise', 'shark', 'booby', 'macaw', 'iguana', 'bear', 'condor'] as const;
const ALLOWED_BOAT_STYLES = ['balsa', 'canoe', 'panga', 'galleon', 'patrol'] as const;
const ALLOWED_ARTIFACT_STYLES = [
  'valdivia_venus',
  'machalilla_stirrup',
  'chorrera_whistle',
  'engobe_red',
  'spondylus',
  'gold_mask',
  'pujili',
] as const;
const ALLOWED_LIGHTING_MOODS = ['day', 'sunset', 'dawn', 'mist', 'night'] as const;

const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

const SCENE_BLUEPRINT_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    summary: { type: 'string' },
    plinthColor: { type: 'string' },
    plinthSideColor: { type: 'string' },
    plinthRadius: { type: 'number' },
    skyTop: { type: 'string' },
    skyHorizon: { type: 'string' },
    fogColor: { type: 'string' },
    fogDensity: { type: 'number' },
    lightingMood: { type: 'string', enum: [...ALLOWED_LIGHTING_MOODS] },
    accentHex: { type: 'string' },
    waterBodies: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          x: { type: 'number' },
          z: { type: 'number' },
          y: { type: 'number' },
          width: { type: 'number' },
          depth: { type: 'number' },
          color: { type: 'string' },
          shape: { type: 'string', enum: ['rect', 'disc'] },
        },
        required: ['x', 'z', 'width', 'depth', 'color', 'shape'],
      },
    },
    mountains: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          x: { type: 'number' },
          z: { type: 'number' },
          radius: { type: 'number' },
          height: { type: 'number' },
          color: { type: 'string' },
          hasSnow: { type: 'boolean' },
          hasPlume: { type: 'boolean' },
          hasMagma: { type: 'boolean' },
        },
        required: ['x', 'z', 'radius', 'height', 'color'],
      },
    },
    structures: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          kind: { type: 'string', enum: [...ALLOWED_STRUCTURE_KINDS] },
          x: { type: 'number' },
          z: { type: 'number' },
          y: { type: 'number' },
          width: { type: 'number' },
          height: { type: 'number' },
          depth: { type: 'number' },
          rotY: { type: 'number' },
          scale: { type: 'number' },
          color: { type: 'string' },
          label: { type: 'string' },
        },
        required: ['kind', 'x', 'z'],
      },
    },
    trees: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          style: { type: 'string', enum: [...ALLOWED_TREE_STYLES] },
          x: { type: 'number' },
          z: { type: 'number' },
          y: { type: 'number' },
          scale: { type: 'number' },
        },
        required: ['style', 'x', 'z'],
      },
    },
    figures: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          role: { type: 'string', enum: [...ALLOWED_FIGURE_ROLES] },
          x: { type: 'number' },
          z: { type: 'number' },
          y: { type: 'number' },
          rotY: { type: 'number' },
          scale: { type: 'number' },
          label: { type: 'string' },
          activity: { type: 'string' },
        },
        required: ['role', 'x', 'z', 'label', 'activity'],
      },
    },
    animals: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          style: { type: 'string', enum: [...ALLOWED_ANIMAL_STYLES] },
          x: { type: 'number' },
          z: { type: 'number' },
          y: { type: 'number' },
          rotY: { type: 'number' },
        },
        required: ['style', 'x', 'z'],
      },
    },
    boats: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          style: { type: 'string', enum: [...ALLOWED_BOAT_STYLES] },
          x: { type: 'number' },
          z: { type: 'number' },
          y: { type: 'number' },
          rotY: { type: 'number' },
        },
        required: ['style', 'x', 'z'],
      },
    },
    artifacts: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          style: { type: 'string', enum: [...ALLOWED_ARTIFACT_STYLES] },
          x: { type: 'number' },
          z: { type: 'number' },
          y: { type: 'number' },
          scale: { type: 'number' },
        },
        required: ['style', 'x', 'z'],
      },
    },
    infoBoard: {
      type: 'object',
      properties: {
        title: { type: 'string' },
        bullets: { type: 'array', items: { type: 'string' } },
      },
      required: ['title', 'bullets'],
    },
    cameraPos: {
      type: 'array',
      items: { type: 'number' },
    },
    cameraTarget: {
      type: 'array',
      items: { type: 'number' },
    },
  },
  required: [
    'title',
    'summary',
    'plinthColor',
    'plinthSideColor',
    'plinthRadius',
    'skyTop',
    'skyHorizon',
    'fogColor',
    'fogDensity',
    'lightingMood',
    'waterBodies',
    'mountains',
    'structures',
    'trees',
    'figures',
    'animals',
    'boats',
    'artifacts',
    'cameraPos',
    'cameraTarget',
  ],
} as const;

let cachedAi: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  if (!cachedAi) {
    cachedAi = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedAi;
}

function isPrivateOrReservedIp(ip: string): boolean {
  const version = net.isIP(ip);
  if (version === 4) {
    const parts = ip.split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }
  if (version === 6) {
    const norm = ip.toLowerCase();
    if (norm === '::' || norm === '::1') return true;
    if (norm.startsWith('fc') || norm.startsWith('fd')) return true;
    if (norm.startsWith('fe80:')) return true;
    if (norm.startsWith('ff')) return true;
    if (norm.startsWith('::ffff:')) {
      return isPrivateOrReservedIp(norm.slice('::ffff:'.length));
    }
    return false;
  }
  return true;
}

async function fetchExternalImageSafe(rawUrl: string): Promise<{ mimeType: string; dataBase64: string } | null> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
  if (parsed.hostname === 'localhost' || parsed.hostname.endsWith('.local')) return null;

  try {
    const lookupResults = await dns.lookup(parsed.hostname, { all: true });
    if (lookupResults.length === 0) return null;
    for (const rec of lookupResults) {
      if (isPrivateOrReservedIp(rec.address)) {
        return null;
      }
    }
  } catch {
    return null;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const resp = await fetch(parsed.toString(), {
      signal: controller.signal,
      redirect: 'error',
      headers: {
        'User-Agent': 'Ecuador3DAtlas/1.0',
        Accept: 'image/*',
      },
    });
    if (!resp.ok) return null;
    const contentType = (resp.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    if (!ALLOWED_IMAGE_MIMES.has(contentType)) return null;
    const contentLength = Number(resp.headers.get('content-length') || 0);
    if (contentLength > MAX_IMAGE_BYTES) return null;
    const buf = Buffer.from(await resp.arrayBuffer());
    if (buf.length === 0 || buf.length > MAX_IMAGE_BYTES) return null;
    return { mimeType: contentType, dataBase64: buf.toString('base64') };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function safeHex(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.toLowerCase();
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const [, r, g, b] = trimmed;
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return fallback;
}

function clampNum(raw: unknown, min: number, max: number, fallback: number): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return fallback;
  return Math.max(min, Math.min(max, raw));
}

function pickEnum<T extends string>(raw: unknown, allowed: readonly T[], fallback: T): T {
  return typeof raw === 'string' && (allowed as readonly string[]).includes(raw) ? (raw as T) : fallback;
}

function sanitizeBlueprint(raw: unknown, topicTitle: string, imageCount: number) {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const plinthRadius = clampNum(obj.plinthRadius, 11, 16, 13.4);
  const maxR = plinthRadius - 1.3;

  const waterBodies = (Array.isArray(obj.waterBodies) ? obj.waterBodies : []).slice(0, 5).map((w) => {
    const item = w as Record<string, unknown>;
    return {
      x: clampNum(item.x, -maxR, maxR, 0),
      z: clampNum(item.z, -maxR, maxR, 2),
      y: clampNum(item.y, 0.02, 1.5, 0.06),
      width: clampNum(item.width, 1.2, plinthRadius * 1.8, 6),
      depth: clampNum(item.depth, 1.2, plinthRadius * 1.8, 4),
      color: safeHex(item.color, '#2b6f8a'),
      shape: item.shape === 'disc' ? ('disc' as const) : ('rect' as const),
    };
  });

  const mountains = (Array.isArray(obj.mountains) ? obj.mountains : []).slice(0, 6).map((m) => {
    const item = m as Record<string, unknown>;
    return {
      x: clampNum(item.x, -maxR, maxR, 0),
      z: clampNum(item.z, -maxR, maxR, -6),
      radius: clampNum(item.radius, 1.4, 5.8, 3.2),
      height: clampNum(item.height, 2.0, 10.5, 5.2),
      color: safeHex(item.color, '#5c5248'),
      hasSnow: Boolean(item.hasSnow),
      hasPlume: Boolean(item.hasPlume),
      hasMagma: Boolean(item.hasMagma),
    };
  });

  const structures = (Array.isArray(obj.structures) ? obj.structures : []).slice(0, 22).map((s) => {
    const item = s as Record<string, unknown>;
    return {
      kind: pickEnum(item.kind, ALLOWED_STRUCTURE_KINDS, 'adobe'),
      x: clampNum(item.x, -maxR, maxR, 0),
      z: clampNum(item.z, -maxR, maxR, 0),
      y: clampNum(item.y, 0, 5.5, 0),
      width: clampNum(item.width, 0.4, 14, 2.4),
      height: clampNum(item.height, 0.25, 8.5, 1.4),
      depth: clampNum(item.depth, 0.4, 14, 2.4),
      rotY: clampNum(item.rotY, -Math.PI * 2, Math.PI * 2, 0),
      scale: clampNum(item.scale, 0.45, 2.0, 1),
      color: typeof item.color === 'string' ? safeHex(item.color, '#b89f7d') : undefined,
      label: typeof item.label === 'string' ? item.label.slice(0, 48) : undefined,
    };
  });

  const trees = (Array.isArray(obj.trees) ? obj.trees : []).slice(0, 24).map((t) => {
    const item = t as Record<string, unknown>;
    return {
      style: pickEnum(item.style, ALLOWED_TREE_STYLES, 'jungle'),
      x: clampNum(item.x, -maxR, maxR, 0),
      z: clampNum(item.z, -maxR, maxR, 0),
      y: clampNum(item.y, 0, 4.5, 0),
      scale: clampNum(item.scale, 0.55, 1.65, 1),
    };
  });

  const figures = (Array.isArray(obj.figures) ? obj.figures : []).slice(0, 16).map((f) => {
    const item = f as Record<string, unknown>;
    return {
      role: pickEnum(item.role, ALLOWED_FIGURE_ROLES, 'andean_villager'),
      x: clampNum(item.x, -maxR, maxR, 0),
      z: clampNum(item.z, -maxR, maxR, 0),
      y: clampNum(item.y, 0, 5.5, 0),
      rotY: clampNum(item.rotY, -Math.PI * 2, Math.PI * 2, 0),
      scale: clampNum(item.scale, 0.72, 1.35, 1),
      label: typeof item.label === 'string' && item.label.trim() ? item.label.trim().slice(0, 60) : undefined,
      activity:
        typeof item.activity === 'string' && item.activity.trim() ? item.activity.trim().slice(0, 180) : undefined,
    };
  });

  const animals = (Array.isArray(obj.animals) ? obj.animals : []).slice(0, 10).map((a) => {
    const item = a as Record<string, unknown>;
    return {
      style: pickEnum(item.style, ALLOWED_ANIMAL_STYLES, 'llama'),
      x: clampNum(item.x, -maxR, maxR, 0),
      z: clampNum(item.z, -maxR, maxR, 0),
      y: clampNum(item.y, 0, 9.5, 0),
      rotY: clampNum(item.rotY, -Math.PI * 2, Math.PI * 2, 0),
    };
  });

  const boats = (Array.isArray(obj.boats) ? obj.boats : []).slice(0, 6).map((b) => {
    const item = b as Record<string, unknown>;
    return {
      style: pickEnum(item.style, ALLOWED_BOAT_STYLES, 'canoe'),
      x: clampNum(item.x, -maxR, maxR, 0),
      z: clampNum(item.z, -maxR, maxR, 0),
      y: clampNum(item.y, 0.04, 1.2, 0.14),
      rotY: clampNum(item.rotY, -Math.PI * 2, Math.PI * 2, 0),
    };
  });

  const artifacts = (Array.isArray(obj.artifacts) ? obj.artifacts : []).slice(0, 10).map((ar) => {
    const item = ar as Record<string, unknown>;
    return {
      style: pickEnum(item.style, ALLOWED_ARTIFACT_STYLES, 'engobe_red'),
      x: clampNum(item.x, -maxR, maxR, 0),
      z: clampNum(item.z, -maxR, maxR, 0),
      y: clampNum(item.y, 0, 4.5, 0),
      scale: clampNum(item.scale, 0.55, 1.85, 1),
    };
  });

  const rawBoard = obj.infoBoard && typeof obj.infoBoard === 'object' ? (obj.infoBoard as Record<string, unknown>) : null;
  const infoBoard =
    rawBoard && Array.isArray(rawBoard.bullets) && rawBoard.bullets.length > 0
      ? {
          title: typeof rawBoard.title === 'string' && rawBoard.title.trim() ? rawBoard.title.trim().slice(0, 48) : topicTitle.slice(0, 48),
          bullets: rawBoard.bullets
            .filter((b): b is string => typeof b === 'string' && b.trim().length > 0)
            .slice(0, 4)
            .map((b) => b.trim().slice(0, 90)),
        }
      : undefined;

  const camPosRaw = Array.isArray(obj.cameraPos) ? obj.cameraPos : [];
  const camTgtRaw = Array.isArray(obj.cameraTarget) ? obj.cameraTarget : [];
  const cameraPos: [number, number, number] = [
    clampNum(camPosRaw[0], -28, 28, 12),
    clampNum(camPosRaw[1], 7, 26, 13.5),
    clampNum(camPosRaw[2], 8, 30, 21),
  ];
  const cameraTarget: [number, number, number] = [
    clampNum(camTgtRaw[0], -8, 8, 0),
    clampNum(camTgtRaw[1], 0.2, 6, 1.8),
    clampNum(camTgtRaw[2], -8, 8, 0),
  ];

  return {
    title: typeof obj.title === 'string' && obj.title.trim() ? obj.title.trim().slice(0, 64) : topicTitle.slice(0, 64),
    summary:
      typeof obj.summary === 'string' && obj.summary.trim()
        ? obj.summary.trim().slice(0, 240)
        : `Escena 3D recreada a partir de ${imageCount} imagen(es) de referencia.`,
    plinthColor: safeHex(obj.plinthColor, '#7a6b52'),
    plinthSideColor: safeHex(obj.plinthSideColor, '#3b3224'),
    plinthRadius,
    skyTop: safeHex(obj.skyTop, '#2d4b73'),
    skyHorizon: safeHex(obj.skyHorizon, '#c9d8e6'),
    fogColor: safeHex(obj.fogColor, '#b8c8d6'),
    fogDensity: clampNum(obj.fogDensity, 0.004, 0.025, 0.011),
    lightingMood: pickEnum(obj.lightingMood, ALLOWED_LIGHTING_MOODS, 'day'),
    accentHex: safeHex(obj.accentHex, '#f0c24b'),
    waterBodies,
    mountains,
    structures,
    trees,
    figures,
    animals,
    boats,
    artifacts,
    infoBoard,
    cameraPos,
    cameraTarget,
    createdAt: Date.now(),
    imageCount,
  };
}

const VIEW_TYPE_LABELS = {
  top: 'VISTA SUPERIOR (PLANTA)',
  isometric: 'VISTA ISOMÉTRICA (3D GENERAL)',
  ground: 'VISTA A NIVEL DE SUELO',
} as const;

const VIEW_TYPE_INSTRUCTIONS = {
  top: 'Usa esta imagen para deducir la distribución espacial exacta en el plano horizontal (coordenadas x, z): forma del terreno, trazado de caminos o ríos, plazas, ubicación relativa y separación de edificios, árboles, embarcaciones y grupos de personas.',
  isometric: 'Usa esta imagen para deducir los volúmenes 3D, alturas, escalonamientos o niveles de pirámides/terrazas, proporciones entre edificios y montañas, forma de los techos y composición general del diorama.',
  ground: 'Usa esta imagen para deducir los detalles a escala humana: fachadas, materiales y colores exactos, iluminación, cielo/horizonte/niebla, vegetación cercana, vestimenta, roles y actividades de las personas y objetos o artefactos visibles.',
} as const;

const SYSTEM_PROMPT = `Eres un director de arte y arquitecto histórico 3D especializado en dioramas museográficos interactivos del Ecuador, los Andes y el mundo.
Analiza CUIDADOSAMENTE todas las imágenes adjuntas respetando el ángulo de cámara de cada una (Vista superior/planta, Vista isométrica y Vista a nivel de suelo) y FUSIONA toda esa información espacial, volumétrica y visual en un plano JSON para reconstruir ESA escena exacta en un diorama 3D sobre un plinto circular de radio 12 a 15 unidades (coordenadas x, z dentro de -11..11, y >= 0, el frente hacia +z donde está la placa de museo en z = plinthRadius - 0.55).

Reglas importantes de fidelidad multi-vista:
- Cruza las vistas proporcionadas: respeta el mapa en planta (x, z) de la vista superior, las alturas y volúmenes de la vista isométrica y los materiales/colores/atmósfera/personas de la vista a nivel de suelo.
- Si se muestra una pirámide social o estructura escalonada, USA elementos "pyramid_step" apilados con diferentes width/depth/height/y/color y coloca "figures" EN CADA NIVEL (y igual al tope del escalón) con "label" y "activity" en español explicando cada estrato.
- Si muestra edificios coloniales, incas, templos, bohíos, casas de pilotes, malocas, pueblos modernos o plazas, reprodúcelos con sus posiciones y colores reales.
- Si muestra montañas, volcanes, nieve, lava o columnas de humo, represéntalos en "mountains" (normalmente atrás, z negativo).
- Si muestra ríos, lagos, mar o costa, agrégalos en "waterBodies" y añade "boats" si aparecen embarcaciones.
- Incluye entre 4 y 12 "figures" con roles apropiados, "label" (quién es) y "activity" (qué hace, en español claro), distribuidas sin superponerse.
- Incluye árboles, animales o piezas arqueológicas coherentes con lo visible en las fotos.
- Ajusta los colores hexadecimales ("#rrggbb") de cielo, niebla, suelo y agua al ambiente luminoso real de las imágenes.
- Deja despejado el frente central de la placa (z > plinthRadius - 2.6, |x| < 3.6).
- Incluye opcionalmente "infoBoard" con un título breve y 2-4 viñetas concisas en español que resuman lo que muestra la escena.
- Devuelve ÚNICAMENTE el JSON que cumple el esquema.`;

export async function handleScene3dAnalyze(req: Request, res: Response): Promise<void> {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'El servicio de análisis de imágenes aún no está configurado en el servidor (falta GEMINI_API_KEY).',
    });
    return;
  }

  const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
  const topicTitle = typeof body.topicTitle === 'string' ? body.topicTitle.trim().slice(0, 120) : 'Escena histórica';
  const topicPeriod = typeof body.topicPeriod === 'string' ? body.topicPeriod.trim().slice(0, 80) : '';
  const topicRegion = typeof body.topicRegion === 'string' ? body.topicRegion.trim().slice(0, 100) : '';
  const topicSummary = typeof body.topicSummary === 'string' ? body.topicSummary.trim().slice(0, 420) : '';
  const rawImages = Array.isArray(body.images) ? body.images.slice(0, MAX_IMAGES) : [];

  if (rawImages.length === 0) {
    res.status(400).json({ error: 'Agrega al menos una imagen para poder analizarla y recrear la escena 3D.' });
    return;
  }

  const inputBlocks: Array<
    { type: 'text'; text: string } | { type: 'image'; mime_type: string; data: string }
  > = [];
  let validImageCount = 0;
  const providedViews: string[] = [];

  for (const item of rawImages) {
    if (!item || typeof item !== 'object') continue;
    const img = item as Record<string, unknown>;
    const rawView = typeof img.viewType === 'string' ? img.viewType : '';
    const viewType =
      rawView === 'top' || rawView === 'isometric' || rawView === 'ground' ? rawView : null;

    let resolvedImage: { mimeType: string; dataBase64: string } | null = null;
    if (typeof img.dataBase64 === 'string' && img.dataBase64.length > 0) {
      const mime =
        typeof img.mimeType === 'string' && ALLOWED_IMAGE_MIMES.has(img.mimeType.toLowerCase())
          ? img.mimeType.toLowerCase()
          : 'image/jpeg';
      const cleanBase64 = img.dataBase64.replace(/^data:image\/[a-z+]+;base64,/i, '').trim();
      if (cleanBase64.length > 0 && cleanBase64.length <= MAX_IMAGE_BYTES * 1.4) {
        resolvedImage = { mimeType: mime, dataBase64: cleanBase64 };
      }
    } else if (typeof img.url === 'string' && img.url.trim().length > 0) {
      resolvedImage = await fetchExternalImageSafe(img.url.trim());
    }

    if (resolvedImage) {
      validImageCount++;
      if (viewType) {
        providedViews.push(VIEW_TYPE_LABELS[viewType]);
        inputBlocks.push({
          type: 'text',
          text: `IMAGEN ${validImageCount} — ${VIEW_TYPE_LABELS[viewType]}: ${VIEW_TYPE_INSTRUCTIONS[viewType]}`,
        });
      } else {
        inputBlocks.push({
          type: 'text',
          text: `IMAGEN ${validImageCount} — REFERENCIA GENERAL:`,
        });
      }
      inputBlocks.push({
        type: 'image',
        mime_type: resolvedImage.mimeType,
        data: resolvedImage.dataBase64,
      });
    }
  }

  if (validImageCount === 0) {
    res.status(400).json({
      error: 'No se pudo leer ninguna de las imágenes actuales. Prueba subiendo un archivo JPG/PNG desde tu equipo.',
    });
    return;
  }

  const contextText = [
    SYSTEM_PROMPT,
    '',
    `Tema del atlas: ${topicTitle}`,
    topicPeriod ? `Época: ${topicPeriod}` : '',
    topicRegion ? `Región: ${topicRegion}` : '',
    topicSummary ? `Descripción breve: ${topicSummary}` : '',
    `Cantidad de imágenes adjuntas: ${validImageCount}`,
    providedViews.length > 0 ? `Vistas de cámara recibidas: ${providedViews.join(', ')}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      store: false,
      input: [
        { type: 'text', text: contextText },
        ...inputBlocks,
      ],
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: SCENE_BLUEPRINT_SCHEMA,
      },
    });

    const outText = interaction.output_text?.trim();
    if (!outText) {
      res.status(502).json({ error: 'El análisis no devolvió un plano 3D válido. Intenta nuevamente.' });
      return;
    }

    const parsed = JSON.parse(outText);
    const blueprint = sanitizeBlueprint(parsed, topicTitle, validImageCount);
    res.json({ blueprint });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al analizar las imágenes.';
    console.error('[scene3d/analyze] error:', message);
    res.status(502).json({
      error: 'No se pudo completar el análisis de las imágenes en este momento. Intenta de nuevo en unos segundos.',
    });
  }
}
