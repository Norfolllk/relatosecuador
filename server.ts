import 'dotenv/config';
import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isProduction = process.env.NODE_ENV === 'production';
const port = Number(process.env.PORT || 3000);
const host = '0.0.0.0';

interface MediatecaItem {
  filename: string;
  url: string;
  series: string;
  section: string;
  index: string;
  title: string;
}

const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

function formatSlugTitle(raw: string): string {
  const withoutExt = raw.replace(/\.(jpg|jpeg|png|webp)$/i, '');
  const spaced = withoutExt.replace(/[-_]+/g, ' ').trim();
  if (!spaced) return raw;
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

async function listMediatecaItems(): Promise<MediatecaItem[]> {
  const dir = path.join(__dirname, 'public', 'assets', 'mediateca');
  try {
    const entries = await fs.readdir(dir);
    return entries
      .filter((name) => IMAGE_EXTENSIONS.has(path.extname(name).toLowerCase()))
      .sort((a, b) => a.localeCompare(b, 'es', { numeric: true }))
      .map((filename) => {
        const match = /^(\d+)_(\d+)_(\d+)_(.+)\.[^.]+$/.exec(filename);
        if (match) {
          return {
            filename,
            url: `/assets/mediateca/${encodeURIComponent(filename)}`,
            series: match[1],
            section: match[2],
            index: match[3],
            title: formatSlugTitle(match[4]),
          };
        }
        return {
          filename,
          url: `/assets/mediateca/${encodeURIComponent(filename)}`,
          series: 'otros',
          section: '0',
          index: '0',
          title: formatSlugTitle(filename),
        };
      });
  } catch {
    return [];
  }
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '5mb' }));

  // Serve real imported files from public/assets/mediateca
  app.get('/api/mediateca', async (_req, res) => {
    const items = await listMediatecaItems();
    res.json({ count: items.length, items });
  });

  // Serve supplementary curriculum notes imported in public/assets/aistudio/
  app.get('/api/faltantes', async (_req, res) => {
    const filePath = path.join(
      __dirname,
      'public',
      'assets',
      'aistudio',
      'faltantes-portal_cc57366c.md',
    );
    try {
      const markdown = await fs.readFile(filePath, 'utf-8');
      res.json({ markdown });
    } catch {
      res.status(404).json({ error: 'Archivo faltantes-portal no disponible.' });
    }
  });

  // Graceful stubs for AI routes called by the pre-built galeria & mapa-3d sub-apps
  app.post('/api/adapt-script', (_req, res) => {
    res.status(503).json({
      error:
        'La ruta original /api/adapt-script no se incluyó al importar el repositorio desde GitHub.',
    });
  });

  app.post('/api/tts', (_req, res) => {
    res.status(503).json({
      error:
        'La ruta original /api/tts no se incluyó al importar el repositorio desde GitHub.',
    });
  });

  app.post('/api/scene3d/analyze', (_req, res) => {
    res.status(503).json({
      error:
        'La ruta original /api/scene3d/analyze no se incluyó al importar el repositorio desde GitHub.',
    });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get(/^(?!\/api\/).*/, (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, host, () => {
    console.log(`Server listening on http://${host}:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
