import { Router } from 'express';
import type { Request, Response } from 'express';
import { buildFaltantesReport } from '../services/mediatecaService.ts';

export const faltantesRouter = Router();

faltantesRouter.get('/faltantes', (_req: Request, res: Response) => {
  try {
    const report = buildFaltantesReport();
    res.json(report);
  } catch {
    res.status(500).json({ ok: false, error: 'No se pudo generar el reporte de contenidos faltantes.' });
  }
});
