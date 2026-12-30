import { BUNDLED_SCENE_ARCHETYPES, Scene3DViewRole } from '../data/bundledAtlasImages';
import { BaseAtlasEntry } from '../data/timelineAtlasBaseData';
import type { CustomMap3DImage } from './atlasCustomImages';

export type Scene3DBiome = 'andes' | 'costa' | 'amazonia' | 'galapagos' | 'urbano';
export type Scene3DLighting = 'dia' | 'atardecer' | 'noche';
export type Scene3DRenderMode = 'reconstruido' | 'escultorico';
export type Scene3DArchetype = 'auto' | 'cerro-narrio' | 'wolf-el-junco' | 'quijos-cofanes';

export interface Scene3DImagePalette {
  groundHex: string;
  accentHex: string;
  skyHex: string;
  fogHex: string;
  waterHex: string;
  foliageHex: string;
  stoneHex: string;
  keyLightHex: string;
  rimLightHex: string;
  strataHexes?: [string, string, string];
}

export interface SavedAtlasScene3D {
  entryId: string;
  biome: Scene3DBiome;
  lighting: Scene3DLighting;
  elevationScale: number;
  showPhotosIn3D: boolean;
  useImageBackdrop?: boolean;
  backdropImageId?: string;
  renderMode?: Scene3DRenderMode;
  archetype?: Scene3DArchetype;
  viewRoleOverrides?: Record<string, Scene3DViewRole>;
  generatedFromImages?: boolean;
  generatedFromCount?: number;
  imagePalette?: Scene3DImagePalette;
  savedAt: number;
}

export type AtlasScene3DStore = Record<string, SavedAtlasScene3D>;

const STORAGE_KEY = 'ecuador_atlas_3d_scenes_v1';

export const SCENE_3D_BIOME_LABELS: Record<Scene3DBiome, string> = {
  andes: 'Andes',
  costa: 'Costa',
  amazonia: 'Amazonía',
  galapagos: 'Galápagos',
  urbano: 'Patrimonio / Hito',
};

export const SCENE_3D_LIGHTING_LABELS: Record<Scene3DLighting, string> = {
  dia: 'Día',
  atardecer: 'Atardecer',
  noche: 'Noche',
};

export function inferArchetype(entry: Pick<BaseAtlasEntry, 'id' | 'name' | 'summary'>): Scene3DArchetype {
  const direct = BUNDLED_SCENE_ARCHETYPES[entry.id];
  if (direct) return direct;
  const text = `${entry.name} ${entry.summary ?? ''}`.toLowerCase();
  if (/cerro narr/.test(text)) return 'cerro-narrio';
  if (/wolf.*junco|el junco.*wolf|volcán wolf/.test(text)) return 'wolf-el-junco';
  if (/quijos|cof[aá]n/.test(text)) return 'quijos-cofanes';
  return 'auto';
}

export function inferDefaultBiome(entry: BaseAtlasEntry): Scene3DBiome {
  if (entry.geo.isGalapagos || entry.isGalapagos) return 'galapagos';

  const haystack = [
    entry.name,
    entry.location,
    entry.summary,
    entry.geo.regionLabel,
    entry.tags.join(' '),
  ]
    .join(' ')
    .toLowerCase();

  if (/galápagos|galapagos|floreana|isabela|santa cruz|san cristóbal|fernandina|el junco|wolf/.test(haystack)) {
    return 'galapagos';
  }
  if (/amazon|oriente|napo|pastaza|yasuní|yasuni|cuyabeno|shuar|huaorani|waorani|cofán|siona|secoya|achuar|záparo|quijos|lagartococha|limoncocha|tayos/.test(haystack)) {
    return 'amazonia';
  }
  if (/valdivia|machalilla|chorrera|real alto|las vegas|sumpa|tolita|manteño|huancavilca|jocay|salango|puerto lópez|agua blanca|guayas|manabí|esmeraldas|santa elena|puná|isla de la plata|litoral|costa|manglar|pidí/.test(haystack)) {
    return 'costa';
  }
  if (entry.kind === 'hito' || /tratado|ley |constitución|censo|inec|kioto|guayaquil|quito|cuenca|museo|plaza|ferrocarril/.test(haystack)) {
    if (/volcán|cotopaxi|chimborazo|ingapirca|cochasquí|tomebamba|yahuarcocha|paquishapa|pujilí|moray|cusco|machu/.test(haystack)) {
      return 'andes';
    }
    return 'urbano';
  }
  return 'andes';
}

export function getDefaultScene3DConfig(entry: BaseAtlasEntry): SavedAtlasScene3D {
  const archetype = inferArchetype(entry);
  return {
    entryId: entry.id,
    biome: inferDefaultBiome(entry),
    lighting: 'dia',
    elevationScale: 1.0,
    showPhotosIn3D: archetype === 'auto',
    useImageBackdrop: false,
    renderMode: archetype !== 'auto' ? 'escultorico' : 'reconstruido',
    archetype,
    generatedFromImages: false,
    savedAt: 0,
  };
}

export function loadAtlasScene3DStore(): AtlasScene3DStore {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as AtlasScene3DStore;
  } catch {
    return {};
  }
}

export interface SaveAtlasScene3DResult {
  ok: boolean;
  persisted: boolean;
  store: AtlasScene3DStore;
  savedConfig: SavedAtlasScene3D;
  error?: string;
}

export function saveAndVerifyAtlasScene3D(
  config: SavedAtlasScene3D
): SaveAtlasScene3DResult {
  const current = loadAtlasScene3DStore();
  const savedConfig: SavedAtlasScene3D = { ...config, savedAt: Date.now() };
  const next: AtlasScene3DStore = {
    ...current,
    [config.entryId]: savedConfig,
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    // Verify by reading back from storage so confirmation reflects actual persistence.
    const verifiedStore = loadAtlasScene3DStore();
    const persisted = verifiedStore[config.entryId]?.savedAt === savedConfig.savedAt;
    if (!persisted) {
      return {
        ok: false,
        persisted: false,
        store: next,
        savedConfig,
        error:
          'El navegador no confirmó el guardado local de esta escena. Es posible que el almacenamiento esté restringido o lleno.',
      };
    }
    return {
      ok: true,
      persisted: true,
      store: verifiedStore,
      savedConfig,
    };
  } catch {
    return {
      ok: false,
      persisted: false,
      store: next,
      savedConfig,
      error:
        'No se pudo guardar la escena en el navegador (almacenamiento lleno o bloqueado). Elimina alguna imagen pesada e inténtalo de nuevo.',
    };
  }
}

export function saveAtlasScene3D(config: SavedAtlasScene3D): AtlasScene3DStore {
  return saveAndVerifyAtlasScene3D(config).store;
}

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [clampByte(r), clampByte(g), clampByte(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }
  return { h: h * 360, s, l };
}

function blendRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

function loadHtmlImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * Analyzes up to 3 reference views (Mapa superior, Vista isométrica, Nivel del suelo)
 * directly in the browser to extract terrain colors, stratigraphic cutaway strata, sky/horizon
 * atmosphere, biome, lighting preset, and relief scale.
 */
export async function generateScene3DConfigFromImages(
  entry: BaseAtlasEntry,
  images: CustomMap3DImage[],
  previous?: SavedAtlasScene3D
): Promise<SavedAtlasScene3D> {
  const base = previous ?? getDefaultScene3DConfig(entry);
  const sampleImages = images.slice(0, 3);
  if (sampleImages.length === 0) {
    return base;
  }

  let totalPixels = 0;
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  let skyR = 0;
  let skyG = 0;
  let skyB = 0;
  let skyCount = 0;
  let groundR = 0;
  let groundG = 0;
  let groundB = 0;
  let groundCount = 0;
  let greenScore = 0;
  let blueScore = 0;
  let warmScore = 0;
  let darkScore = 0;
  let sandScore = 0;
  let sumLumSq = 0;
  let sumLum = 0;

  // Also sample 3 geological cutaway strata colors from bottom third (best from isometric view)
  const isoCandidate =
    sampleImages.find((i) => i.role === 'isometrica') ?? sampleImages[1] ?? sampleImages[0];
  let strataHexes: [string, string, string] = ['#9f805e', '#7c5d41', '#5c4632'];

  const size = 48;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    for (const item of sampleImages) {
      const img = await loadHtmlImage(item.src);
      if (!img) continue;
      ctx.clearRect(0, 0, size, size);
      try {
        ctx.drawImage(img, 0, 0, size, size);
        const data = ctx.getImageData(0, 0, size, size).data;

        if (item.id === isoCandidate.id) {
          const bands: [number, number, number][] = [
            [0, 0, 0],
            [0, 0, 0],
            [0, 0, 0],
          ];
          const bCounts = [0, 0, 0];
          for (let y = Math.floor(size * 0.62); y < size; y++) {
            const band = Math.min(2, Math.floor(((y - size * 0.62) / (size * 0.38)) * 3));
            for (let x = Math.floor(size * 0.2); x < Math.floor(size * 0.8); x++) {
              const idx = (y * size + x) * 4;
              const r = data[idx];
              const g = data[idx + 1];
              const b = data[idx + 2];
              // Skip near-paper white background
              if (r > 238 && g > 232 && b > 218) continue;
              bands[band][0] += r;
              bands[band][1] += g;
              bands[band][2] += b;
              bCounts[band]++;
            }
          }
          strataHexes = [
            bCounts[0] > 0
              ? rgbToHex(bands[0][0] / bCounts[0], bands[0][1] / bCounts[0], bands[0][2] / bCounts[0])
              : '#a98964',
            bCounts[1] > 0
              ? rgbToHex(bands[1][0] / bCounts[1], bands[1][1] / bCounts[1], bands[1][2] / bCounts[1])
              : '#7d5f42',
            bCounts[2] > 0
              ? rgbToHex(bands[2][0] / bCounts[2], bands[2][1] / bCounts[2], bands[2][2] / bCounts[2])
              : '#594430',
          ];
        }

        for (let y = 0; y < size; y++) {
          for (let x = 0; x < size; x++) {
            const idx = (y * size + x) * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];
            if (r > 240 && g > 235 && b > 220) continue; // ignore parchment margin
            const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
            const { h, s, l } = rgbToHsl(r, g, b);

            totalPixels++;
            sumR += r;
            sumG += g;
            sumB += b;
            sumLum += lum;
            sumLumSq += lum * lum;

            if (y < size * 0.35) {
              skyR += r;
              skyG += g;
              skyB += b;
              skyCount++;
            } else if (y > size * 0.6) {
              groundR += r;
              groundG += g;
              groundB += b;
              groundCount++;
            }

            if (g > r * 1.04 && g > b * 1.05 && s > 0.1 && h >= 65 && h <= 165) {
              greenScore++;
            }
            if (b > r * 1.08 && b > g * 1.02 && s > 0.12 && h >= 170 && h <= 250) {
              blueScore++;
            }
            if (r > b * 1.25 && r >= g * 0.98 && s > 0.22 && (h < 50 || h > 330)) {
              warmScore++;
            }
            if (r > 130 && g > 110 && b < g * 0.92 && s > 0.12 && s < 0.55 && l > 0.38) {
              sandScore++;
            }
            if (lum < 0.24) {
              darkScore++;
            }
          }
        }
      } catch {
        // Ignore tainted canvas errors gracefully.
      }
    }
  }

  const archetype = inferArchetype(entry);
  const superiorImg = sampleImages.find((i) => i.role === 'superior');
  const groundImg = sampleImages.find((i) => i.role === 'suelo') ?? sampleImages[sampleImages.length - 1];

  if (totalPixels === 0) {
    return {
      ...base,
      archetype,
      renderMode: archetype !== 'auto' ? 'escultorico' : 'reconstruido',
      showPhotosIn3D: false,
      useImageBackdrop: Boolean(groundImg && archetype === 'auto'),
      backdropImageId: groundImg?.id,
      generatedFromImages: true,
      generatedFromCount: sampleImages.length,
      savedAt: Date.now(),
    };
  }

  const avgR = sumR / totalPixels;
  const avgG = sumG / totalPixels;
  const avgB = sumB / totalPixels;
  const avgLum = sumLum / totalPixels;
  const lumVar = Math.max(0, sumLumSq / totalPixels - avgLum * avgLum);
  const contrast = Math.sqrt(lumVar);

  const gRatio = greenScore / totalPixels;
  const bRatio = blueScore / totalPixels;
  const wRatio = warmScore / totalPixels;
  const sRatio = sandScore / totalPixels;
  const dRatio = darkScore / totalPixels;

  const topRgb: [number, number, number] =
    skyCount > 0 ? [skyR / skyCount, skyG / skyCount, skyB / skyCount] : [avgR, avgG, avgB];
  const botRgb: [number, number, number] =
    groundCount > 0
      ? [groundR / groundCount, groundG / groundCount, groundB / groundCount]
      : [avgR, avgG, avgB];

  let lighting: Scene3DLighting = 'dia';
  if (avgLum < 0.34 || dRatio > 0.45) {
    lighting = 'noche';
  } else if (wRatio > 0.24 || (topRgb[0] > topRgb[2] * 1.18 && avgLum < 0.68)) {
    lighting = 'atardecer';
  }

  const defaultBiome = inferDefaultBiome(entry);
  let biome: Scene3DBiome = defaultBiome;
  if (archetype === 'cerro-narrio') biome = 'andes';
  else if (archetype === 'wolf-el-junco') biome = 'galapagos';
  else if (archetype === 'quijos-cofanes') biome = 'amazonia';
  else if (gRatio > 0.36) biome = 'amazonia';
  else if (bRatio > 0.38 && sRatio > 0.1) biome = 'costa';
  else if (bRatio > 0.34 && dRatio > 0.18) biome = 'galapagos';
  else if (sRatio > 0.3 && bRatio < 0.15) biome = defaultBiome === 'urbano' ? 'urbano' : 'andes';

  const groundRgb = blendRgb(botRgb, [118, 108, 86], 0.35);
  const accentRgb = blendRgb([avgR, avgG, avgB], groundRgb, 0.4);
  const skyTarget: [number, number, number] =
    lighting === 'noche'
      ? [18, 28, 48]
      : lighting === 'atardecer'
      ? [242, 184, 142]
      : [216, 232, 244];
  const skyRgb = blendRgb(topRgb, skyTarget, lighting === 'noche' ? 0.62 : 0.56);
  const fogRgb = blendRgb(skyRgb, groundRgb, 0.12);
  const waterRgb = blendRgb(
    bRatio > 0.08 ? [topRgb[0] * 0.42, Math.max(105, avgG * 0.9), Math.max(135, avgB * 1.12)] : [38, 134, 152],
    [22, 118, 142],
    0.35
  );
  const foliageRgb: [number, number, number] =
    gRatio > 0.1
      ? blendRgb([avgR * 0.58, Math.max(92, avgG * 0.92), avgB * 0.55], [76, 112, 62], 0.42)
      : [76, 112, 62];
  const stoneRgb = blendRgb([avgR, avgG, avgB], [146, 136, 120], 0.65);

  const keyLightHex =
    lighting === 'noche' ? '#cbd5e1' : lighting === 'atardecer' ? '#ffedd5' : '#fff7e6';
  const rimLightHex =
    lighting === 'noche'
      ? rgbToHex(Math.max(140, avgR), Math.max(110, avgG), Math.max(90, avgB))
      : lighting === 'atardecer'
      ? '#fb7185'
      : '#b8d4ee';

  const elevationScale =
    Math.round(Math.max(0.8, Math.min(1.6, 0.9 + contrast * 2.2)) * 10) / 10;

  return {
    entryId: entry.id,
    biome,
    lighting,
    elevationScale,
    archetype,
    renderMode: archetype !== 'auto' ? 'escultorico' : superiorImg ? 'reconstruido' : 'escultorico',
    showPhotosIn3D: false,
    useImageBackdrop: archetype === 'auto' && Boolean(groundImg),
    backdropImageId: groundImg?.id,
    generatedFromImages: true,
    generatedFromCount: sampleImages.length,
    imagePalette: {
      groundHex: rgbToHex(...groundRgb),
      accentHex: rgbToHex(...accentRgb),
      skyHex: rgbToHex(...skyRgb),
      fogHex: rgbToHex(...fogRgb),
      waterHex: rgbToHex(...waterRgb),
      foliageHex: rgbToHex(...foliageRgb),
      stoneHex: rgbToHex(...stoneRgb),
      keyLightHex,
      rimLightHex,
      strataHexes,
    },
    savedAt: Date.now(),
  };
}
