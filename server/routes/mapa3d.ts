import fs from 'fs';
import { Router } from 'express';
import type { Request, Response } from 'express';
import { SERVER_PATHS } from '../config/env.ts';

export const mapa3dRouter = Router();

mapa3dRouter.get('/mapa-3d/manifest', (_req: Request, res: Response) => {
  try {
    if (!fs.existsSync(SERVER_PATHS.MAPA_3D_MANIFEST_FILE)) {
      res.status(404).json({ ok: false, error: 'Manifiesto de mapa-3d no encontrado.' });
      return;
    }
    const raw = fs.readFileSync(SERVER_PATHS.MAPA_3D_MANIFEST_FILE, 'utf8');
    const data = JSON.parse(raw) as Record<string, unknown>;
    res.json({ ok: true, ...data });
  } catch {
    res.status(500).json({ ok: false, error: 'No se pudo leer el manifiesto de mapa-3d.' });
  }
});
