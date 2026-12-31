import express from 'express';
import type { Request, Response } from 'express';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { handleScene3dAnalyze } from './scene3dAnalyze.ts';

dotenv.config({ quiet: true });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const PUBLIC_ASSETS_DIR = path.resolve(__dirname, 'public', 'assets', 'aistudio');
const DIST_DIR = path.resolve(__dirname, 'dist');
const DIST_ASSETS_DIR = path.resolve(DIST_DIR, 'assets', 'aistudio');

const SAVED_HTML_FILENAME = 'historia-ecuador-3d-saved.html';
const SAVED_META_FILENAME = 'historia-ecuador-3d-saved.meta.json';
const SAVED_PUBLIC_URL = `/assets/aistudio/${SAVED_HTML_FILENAME}`;
const MAX_HTML_BYTES = 45 * 1024 * 1024;

interface SavedMapMeta {
  name: string;
  sizeBytes: number;
  updatedAt: number;
}

function assertInsideDir(baseDir: string, targetPath: string): string {
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(targetPath);
  if (!resolvedTarget.startsWith(resolvedBase + path.sep)) {
    throw new Error('Ruta de archivo no permitida.');
  }
  return resolvedTarget;
}

function sanitizeDisplayName(rawName: unknown): string {
  if (typeof rawName !== 'string') return 'historia-ecuador-3d.html';
  const base = path.basename(rawName.trim()).replace(/[\x00-\x1f\x7f<>:"/\\|?*]/g, '');
  const trimmed = base.slice(0, 120).trim();
  if (!trimmed) return 'historia-ecuador-3d.html';
  const lower = trimmed.toLowerCase();
  if (!lower.endsWith('.html') && !lower.endsWith('.htm')) {
    return `${trimmed}.html`;
  }
  return trimmed;
}

function isSameOriginMutation(req: Request): boolean {
  const requestedWith = req.headers['x-requested-with'];
  if (requestedWith !== 'fetch') return false;

  const originHeader = req.headers.origin;
  if (!originHeader || typeof originHeader !== 'string') return true;

  try {
    const originHost = new URL(originHeader).host;
    const forwardedHost = req.headers['x-forwarded-host'];
    const hostHeader =
      (typeof forwardedHost === 'string' && forwardedHost.split(',')[0].trim()) ||
      req.headers.host ||
      '';
    return Boolean(hostHeader) && originHost === hostHeader;
  } catch {
    return false;
  }
}

function readSavedMeta(): SavedMapMeta | null {
  try {
    const htmlPath = assertInsideDir(
      PUBLIC_ASSETS_DIR,
      path.join(PUBLIC_ASSETS_DIR, SAVED_HTML_FILENAME)
    );
    if (!fs.existsSync(htmlPath)) return null;
    const stat = fs.statSync(htmlPath);
    const metaPath = assertInsideDir(
      PUBLIC_ASSETS_DIR,
      path.join(PUBLIC_ASSETS_DIR, SAVED_META_FILENAME)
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

function writeFileAtomically(baseDir: string, filename: string, content: Buffer | string): string {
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

function removeFileIfPresent(baseDir: string, filename: string): void {
  const targetPath = assertInsideDir(baseDir, path.join(baseDir, filename));
  if (fs.existsSync(targetPath)) {
    fs.unlinkSync(targetPath);
  }
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);

  app.get('/api/map3d-saved', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const meta = readSavedMeta();
    if (!meta) {
      res.json({ saved: false, name: null, url: null });
      return;
    }
    res.json({
      saved: true,
      name: meta.name,
      url: `${SAVED_PUBLIC_URL}?v=${meta.updatedAt}`,
      sizeBytes: meta.sizeBytes,
      updatedAt: meta.updatedAt,
    });
  });

  app.post(
    '/api/map3d-saved',
    express.raw({ type: ['text/html', 'application/octet-stream'], limit: MAX_HTML_BYTES }),
    (req: Request, res: Response) => {
      res.setHeader('Cache-Control', 'no-store');
      if (!isSameOriginMutation(req)) {
        res.status(403).json({ ok: false, error: 'Solicitud no autorizada.' });
        return;
      }

      if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
        res.status(400).json({ ok: false, error: 'No se recibió contenido HTML.' });
        return;
      }

      if (req.body.length > MAX_HTML_BYTES) {
        res.status(413).json({ ok: false, error: 'El archivo supera el límite permitido (45 MB).' });
        return;
      }

      const headSnippet = req.body.subarray(0, 512).toString('utf8').trimStart().toLowerCase();
      if (!headSnippet.startsWith('<!doctype html') && !headSnippet.startsWith('<html')) {
        res.status(400).json({ ok: false, error: 'El archivo no parece ser un documento HTML válido.' });
        return;
      }

      let displayName = 'historia-ecuador-3d.html';
      const rawHeader = req.headers['x-map-filename'];
      if (typeof rawHeader === 'string') {
        try {
          displayName = sanitizeDisplayName(decodeURIComponent(rawHeader));
        } catch {
          displayName = sanitizeDisplayName(rawHeader);
        }
      }

      const meta: SavedMapMeta = {
        name: displayName,
        sizeBytes: req.body.length,
        updatedAt: Date.now(),
      };

      try {
        writeFileAtomically(PUBLIC_ASSETS_DIR, SAVED_HTML_FILENAME, req.body);
        writeFileAtomically(PUBLIC_ASSETS_DIR, SAVED_META_FILENAME, JSON.stringify(meta));
        if (fs.existsSync(DIST_DIR)) {
          writeFileAtomically(DIST_ASSETS_DIR, SAVED_HTML_FILENAME, req.body);
          writeFileAtomically(DIST_ASSETS_DIR, SAVED_META_FILENAME, JSON.stringify(meta));
        }
        res.json({
          ok: true,
          name: meta.name,
          url: `${SAVED_PUBLIC_URL}?v=${meta.updatedAt}`,
          sizeBytes: meta.sizeBytes,
          updatedAt: meta.updatedAt,
        });
      } catch {
        res.status(500).json({ ok: false, error: 'No se pudo guardar el HTML en el servidor.' });
      }
    }
  );

  app.delete('/api/map3d-saved', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!isSameOriginMutation(req)) {
      res.status(403).json({ ok: false, error: 'Solicitud no autorizada.' });
      return;
    }

    try {
      removeFileIfPresent(PUBLIC_ASSETS_DIR, SAVED_HTML_FILENAME);
      removeFileIfPresent(PUBLIC_ASSETS_DIR, SAVED_META_FILENAME);
      if (fs.existsSync(DIST_ASSETS_DIR)) {
        removeFileIfPresent(DIST_ASSETS_DIR, SAVED_HTML_FILENAME);
        removeFileIfPresent(DIST_ASSETS_DIR, SAVED_META_FILENAME);
      }
      res.json({ ok: true });
    } catch {
      res.status(500).json({ ok: false, error: 'No se pudo eliminar el HTML del servidor.' });
    }
  });

  app.post(
    '/api/scene3d/analyze',
    express.json({ limit: '25mb' }),
    handleScene3dAnalyze
  );

  if (IS_PROD) {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
