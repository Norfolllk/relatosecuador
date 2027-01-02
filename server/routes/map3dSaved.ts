import express, { Router } from 'express';
import type { Request, Response } from 'express';
import { SERVER_LIMITS } from '../config/env.ts';
import { isSameOriginMutation, sanitizeDisplayName } from '../middleware/security.ts';
import {
  SAVED_PUBLIC_URL,
  deleteMap3dHtml,
  readSavedMeta,
  saveMap3dHtml,
} from '../services/map3dStorage.ts';

export const map3dSavedRouter = Router();

map3dSavedRouter.get('/map3d-saved', (_req: Request, res: Response) => {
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

map3dSavedRouter.post(
  '/map3d-saved',
  express.raw({
    type: ['text/html', 'application/octet-stream'],
    limit: SERVER_LIMITS.MAX_HTML_BYTES,
  }),
  (req: Request, res: Response) => {
    if (!isSameOriginMutation(req)) {
      res.status(403).json({ ok: false, error: 'Solicitud no autorizada.' });
      return;
    }

    if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
      res.status(400).json({ ok: false, error: 'No se recibió contenido HTML.' });
      return;
    }

    if (req.body.length > SERVER_LIMITS.MAX_HTML_BYTES) {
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

    try {
      const meta = saveMap3dHtml(req.body, displayName);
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

map3dSavedRouter.delete('/map3d-saved', (req: Request, res: Response) => {
  if (!isSameOriginMutation(req)) {
    res.status(403).json({ ok: false, error: 'Solicitud no autorizada.' });
    return;
  }

  try {
    deleteMap3dHtml();
    res.json({ ok: true });
  } catch {
    res.status(500).json({ ok: false, error: 'No se pudo eliminar el HTML del servidor.' });
  }
});
