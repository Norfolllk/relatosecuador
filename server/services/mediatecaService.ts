import fs from 'fs';
import path from 'path';
import { SERVER_PATHS } from '../config/env.ts';
import { assertInsideDir } from '../middleware/security.ts';

export interface MediatecaItem {
  n?: number;
  code?: string;
  collection?: string;
  scene?: string;
  title?: string;
  file?: string;
  description?: string;
  url?: string;
}

export interface MediatecaManifest {
  title: string;
  description: string;
  total: number;
  items: MediatecaItem[];
}

export interface FaltanteEntry {
  unit: string;
  story: string;
  title: string;
  excerpt: string;
}

export interface FaltantesReport {
  ok: boolean;
  sourceFile: string | null;
  entriesCount: number;
  entries: FaltanteEntry[];
  missingMediatecaFiles: string[];
  checkedMediatecaCount: number;
}

let cachedManifest: { mtimeMs: number; data: MediatecaManifest } | null = null;

export function loadMediatecaManifest(): MediatecaManifest {
  const manifestPath = assertInsideDir(
    SERVER_PATHS.MEDIATECA_DIR,
    SERVER_PATHS.MEDIATECA_MANIFEST_FILE
  );
  if (!fs.existsSync(manifestPath)) {
    return {
      title: 'Mediateca',
      description: 'Manifiesto de mediateca no disponible.',
      total: 0,
      items: [],
    };
  }

  const stat = fs.statSync(manifestPath);
  if (cachedManifest && cachedManifest.mtimeMs === stat.mtimeMs) {
    return cachedManifest.data;
  }

  const parsed = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as Partial<MediatecaManifest>;
  const items: MediatecaItem[] = Array.isArray(parsed.items)
    ? parsed.items.map((item) => {
        const safeFile = typeof item.file === 'string' ? path.basename(item.file) : '';
        return {
          ...item,
          file: safeFile,
          url: safeFile ? `/assets/mediateca/${safeFile}` : undefined,
        };
      })
    : [];

  const data: MediatecaManifest = {
    title: typeof parsed.title === 'string' ? parsed.title : 'Mediateca',
    description: typeof parsed.description === 'string' ? parsed.description : '',
    total: typeof parsed.total === 'number' ? parsed.total : items.length,
    items,
  };

  cachedManifest = { mtimeMs: stat.mtimeMs, data };
  return data;
}

export function getMediatecaCollections(manifest: MediatecaManifest): Array<{ name: string; count: number }> {
  const counts = new Map<string, number>();
  for (const item of manifest.items) {
    const col = typeof item.collection === 'string' && item.collection.trim() ? item.collection.trim() : 'General';
    counts.set(col, (counts.get(col) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'es'));
}

export function buildFaltantesReport(): FaltantesReport {
  const entries: FaltanteEntry[] = [];
  let sourceFile: string | null = null;

  try {
    const mdPath = assertInsideDir(
      SERVER_PATHS.PUBLIC_ASSETS_DIR,
      SERVER_PATHS.FALTANTES_MD_FILE
    );
    if (fs.existsSync(mdPath)) {
      sourceFile = '/assets/aistudio/faltantes-portal_cc57366c.md';
      const raw = fs.readFileSync(mdPath, 'utf8');
      const lines = raw.split(/\r?\n/);
      let unit = '';
      let story = '';
      let title = '';
      let body: string[] = [];

      const flush = () => {
        if (title) {
          entries.push({
            unit,
            story,
            title,
            excerpt: body.join(' ').replace(/\s+/g, ' ').trim().slice(0, 320),
          });
          title = '';
          body = [];
        }
      };

      for (const line of lines) {
        if (line.startsWith('## ')) {
          flush();
          unit = line.slice(3).trim();
        } else if (line.startsWith('### ')) {
          flush();
          story = line.slice(4).trim();
        } else if (line.startsWith('#### ')) {
          flush();
          title = line.slice(5).trim();
        } else if (title && line.trim()) {
          body.push(line.replace(/\*/g, '').trim());
        }
      }
      flush();
    }
  } catch {
    // Continúa con la verificación de mediateca aunque no exista el markdown
  }

  const manifest = loadMediatecaManifest();
  const missingMediatecaFiles: string[] = [];
  for (const item of manifest.items) {
    if (!item.file) continue;
    try {
      const diskPath = assertInsideDir(
        SERVER_PATHS.MEDIATECA_DIR,
        path.join(SERVER_PATHS.MEDIATECA_DIR, item.file)
      );
      if (!fs.existsSync(diskPath)) {
        missingMediatecaFiles.push(item.file);
      }
    } catch {
      missingMediatecaFiles.push(item.file);
    }
  }

  return {
    ok: true,
    sourceFile,
    entriesCount: entries.length,
    entries,
    missingMediatecaFiles,
    checkedMediatecaCount: manifest.items.length,
  };
}
