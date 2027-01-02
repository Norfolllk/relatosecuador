import { Router } from 'express';
import type { Request, Response } from 'express';
import { SERVER_LIMITS } from '../config/env.ts';
import { getMediatecaCollections, loadMediatecaManifest } from '../services/mediatecaService.ts';

export const mediatecaRouter = Router();

mediatecaRouter.get('/mediateca', (req: Request, res: Response) => {
  try {
    const manifest = loadMediatecaManifest();
    const rawCollection = typeof req.query.collection === 'string' ? req.query.collection.trim().slice(0, 80) : '';
    const rawQuery = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase().slice(0, 120) : '';
    const rawLimit = Number(req.query.limit);
    const rawOffset = Number(req.query.offset);

    const limit = Number.isFinite(rawLimit)
      ? Math.max(1, Math.min(SERVER_LIMITS.MAX_MEDIATECA_LIMIT, Math.floor(rawLimit)))
      : manifest.items.length || SERVER_LIMITS.DEFAULT_MEDIATECA_LIMIT;
    const offset = Number.isFinite(rawOffset) ? Math.max(0, Math.floor(rawOffset)) : 0;

    const filtered = manifest.items.filter((item) => {
      if (rawCollection) {
        const col = (item.collection || '').toLowerCase();
        if (col !== rawCollection.toLowerCase()) return false;
      }
      if (rawQuery) {
        const haystack = [item.title, item.description, item.collection, item.scene, item.code, item.file]
          .filter((v): v is string => typeof v === 'string')
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(rawQuery)) return false;
      }
      return true;
    });

    const items = filtered.slice(offset, offset + limit);

    res.json({
      ok: true,
      title: manifest.title,
      description: manifest.description,
      total: manifest.total,
      filteredTotal: filtered.length,
      offset,
      limit,
      collections: getMediatecaCollections(manifest),
      items,
    });
  } catch {
    res.status(500).json({ ok: false, error: 'No se pudo cargar el catálogo de la mediateca.' });
  }
});
