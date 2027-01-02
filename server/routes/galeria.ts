import fs from 'fs';
import { Router } from 'express';
import type { Request, Response } from 'express';
import { SERVER_LIMITS, SERVER_PATHS } from '../config/env.ts';

interface GaleriaManifestItem {
  n: number;
  collection: string;
  file: string;
  url: string;
  title: string;
}

interface GaleriaManifest {
  id: string;
  title: string;
  description: string;
  entryUrl: string;
  apiEndpoint: string;
  firestoreCollections: string[];
  bundles: Array<{ file: string; url: string; type: string }>;
  collections: Array<{ name: string; count: number }>;
  total: number;
  items: GaleriaManifestItem[];
}

export const galeriaRouter = Router();

const norm = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

galeriaRouter.get('/galeria/manifest', (req: Request, res: Response) => {
  try {
    if (!fs.existsSync(SERVER_PATHS.GALERIA_MANIFEST_FILE)) {
      res.status(404).json({ ok: false, error: 'Manifiesto de galería no encontrado.' });
      return;
    }
    const raw = fs.readFileSync(SERVER_PATHS.GALERIA_MANIFEST_FILE, 'utf8');
    const data = JSON.parse(raw) as GaleriaManifest;

    const q = typeof req.query.q === 'string' ? norm(req.query.q.trim()) : '';
    const collection =
      typeof req.query.collection === 'string' ? norm(req.query.collection.trim()) : '';
    const rawLimit = Number(req.query.limit);
    const limit =
      Number.isInteger(rawLimit) && rawLimit > 0
        ? Math.min(rawLimit, SERVER_LIMITS.MAX_MEDIATECA_LIMIT)
        : SERVER_LIMITS.DEFAULT_MEDIATECA_LIMIT;
    const rawOffset = Number(req.query.offset);
    const offset = Number.isInteger(rawOffset) && rawOffset >= 0 ? rawOffset : 0;

    let items = Array.isArray(data.items) ? data.items : [];
    if (collection) {
      items = items.filter((item) => norm(item.collection) === collection);
    }
    if (q) {
      items = items.filter((item) =>
        norm(`${item.collection} ${item.title} ${item.file}`).includes(q)
      );
    }

    res.json({
      ok: true,
      id: data.id,
      title: data.title,
      description: data.description,
      entryUrl: data.entryUrl,
      apiEndpoint: data.apiEndpoint,
      firestoreCollections: data.firestoreCollections,
      bundles: data.bundles,
      collections: data.collections,
      total: data.total,
      filteredTotal: items.length,
      offset,
      limit,
      items: items.slice(offset, offset + limit),
    });
  } catch {
    res.status(500).json({ ok: false, error: 'No se pudo leer el manifiesto de la galería.' });
  }
});
