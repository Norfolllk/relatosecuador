import fs from 'fs';
import path from 'path';
import { SERVER_PATHS } from '../config/env.ts';
import { assertInsideDir, sanitizeDisplayName } from '../middleware/security.ts';

export const SAVED_HTML_FILENAME = 'historia-ecuador-3d-saved.html';
export const SAVED_META_FILENAME = 'historia-ecuador-3d-saved.meta.json';
export const SAVED_PUBLIC_URL = `/assets/aistudio/${SAVED_HTML_FILENAME}`;

export interface SavedMapMeta {
  name: string;
  sizeBytes: number;
  updatedAt: number;
}

export function readSavedMeta(): SavedMapMeta | null {
  try {
    const htmlPath = assertInsideDir(
      SERVER_PATHS.PUBLIC_ASSETS_DIR,
      path.join(SERVER_PATHS.PUBLIC_ASSETS_DIR, SAVED_HTML_FILENAME)
    );
    if (!fs.existsSync(htmlPath)) return null;
    const stat = fs.statSync(htmlPath);
    const metaPath = assertInsideDir(
      SERVER_PATHS.PUBLIC_ASSETS_DIR,
      path.join(SERVER_PATHS.PUBLIC_ASSETS_DIR, SAVED_META_FILENAME)
    );
    if (fs.existsSync(metaPath)) {
      const parsed = JSON.parse(fs.readFileSync(metaPath, 'utf8')) as Partial<SavedMapMeta>;
      if (typeof parsed.name === 'string' && typeof parsed.updatedAt === 'number') {
        return {
          name: sanitizeDisplayName(parsed.name),
          sizeBytes: typeof parsed.sizeBytes === 'number' ? parsed.sizeBytes : stat.size,
          updatedAt: parsed.updatedAt,
        };
      }
    }
    return {
      name: SAVED_HTML_FILENAME,
      sizeBytes: stat.size,
      updatedAt: Math.round(stat.mtimeMs),
    };
  } catch {
    return null;
  }
}

export function writeFileAtomically(
  baseDir: string,
  filename: string,
  content: Buffer | string
): string {
  fs.mkdirSync(baseDir, { recursive: true });
  const targetPath = assertInsideDir(baseDir, path.join(baseDir, filename));
  const tmpPath = assertInsideDir(
    baseDir,
    path.join(baseDir, `.${filename}.${process.pid}.${Date.now()}.tmp`)
  );
  fs.writeFileSync(tmpPath, content);
  fs.renameSync(tmpPath, targetPath);
  return targetPath;
}

export function removeFileIfPresent(baseDir: string, filename: string): void {
  const targetPath = assertInsideDir(baseDir, path.join(baseDir, filename));
  if (fs.existsSync(targetPath)) {
    fs.unlinkSync(targetPath);
  }
}

export function saveMap3dHtml(content: Buffer, displayName: string): SavedMapMeta {
  const meta: SavedMapMeta = {
    name: sanitizeDisplayName(displayName),
    sizeBytes: content.length,
    updatedAt: Date.now(),
  };

  writeFileAtomically(SERVER_PATHS.PUBLIC_ASSETS_DIR, SAVED_HTML_FILENAME, content);
  writeFileAtomically(SERVER_PATHS.PUBLIC_ASSETS_DIR, SAVED_META_FILENAME, JSON.stringify(meta));
  if (fs.existsSync(SERVER_PATHS.DIST_DIR)) {
    writeFileAtomically(SERVER_PATHS.DIST_ASSETS_DIR, SAVED_HTML_FILENAME, content);
    writeFileAtomically(SERVER_PATHS.DIST_ASSETS_DIR, SAVED_META_FILENAME, JSON.stringify(meta));
  }
  return meta;
}

export function deleteMap3dHtml(): void {
  removeFileIfPresent(SERVER_PATHS.PUBLIC_ASSETS_DIR, SAVED_HTML_FILENAME);
  removeFileIfPresent(SERVER_PATHS.PUBLIC_ASSETS_DIR, SAVED_META_FILENAME);
  if (fs.existsSync(SERVER_PATHS.DIST_ASSETS_DIR)) {
    removeFileIfPresent(SERVER_PATHS.DIST_ASSETS_DIR, SAVED_HTML_FILENAME);
    removeFileIfPresent(SERVER_PATHS.DIST_ASSETS_DIR, SAVED_META_FILENAME);
  }
}
