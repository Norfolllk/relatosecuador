import fs from 'fs';
import { Router } from 'express';
import type { Request, Response } from 'express';
import { SERVER_ENV, SERVER_PATHS } from '../config/env.ts';
import { readSavedMeta } from '../services/map3dStorage.ts';
import { loadMediatecaManifest } from '../services/mediatecaService.ts';

export const healthRouter = Router();

healthRouter.get('/health', (_req: Request, res: Response) => {
  const manifest = loadMediatecaManifest();
  const savedMap = readSavedMeta();
  res.json({
    ok: true,
    status: 'healthy',
    env: SERVER_ENV.NODE_ENV,
    uptimeSeconds: Math.round(process.uptime()),
    services: {
      geminiConfigured: SERVER_ENV.HAS_GEMINI_KEY,
      firebaseConfigured: fs.existsSync(SERVER_PATHS.FIREBASE_CONFIG_FILE),
      mediatecaItems: manifest.items.length,
      mapa3dManifestPresent: fs.existsSync(SERVER_PATHS.MAPA_3D_MANIFEST_FILE),
      galeriaManifestPresent: fs.existsSync(SERVER_PATHS.GALERIA_MANIFEST_FILE),
      savedMap3dPresent: Boolean(savedMap),
    },
  });
});
