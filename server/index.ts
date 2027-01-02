import type { Express, Request, Response } from 'express';
import { apiSecurityHeaders } from './middleware/security.ts';
import { faltantesRouter } from './routes/faltantes.ts';
import { galeriaRouter } from './routes/galeria.ts';
import { healthRouter } from './routes/health.ts';
import { mapa3dRouter } from './routes/mapa3d.ts';
import { map3dSavedRouter } from './routes/map3dSaved.ts';
import { mediatecaRouter } from './routes/mediateca.ts';
import { scene3dRouter } from './routes/scene3d.ts';

/**
 * Registra todos los endpoints /api del backend con cabeceras de seguridad
 * y respuesta JSON 404 para rutas API inexistentes.
 */
export function registerApiRoutes(app: Express): void {
  app.use('/api', apiSecurityHeaders);
  app.use('/api', healthRouter);
  app.use('/api', mapa3dRouter);
  app.use('/api', galeriaRouter);
  app.use('/api', mediatecaRouter);
  app.use('/api', faltantesRouter);
  app.use('/api', map3dSavedRouter);
  app.use('/api', scene3dRouter);

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ ok: false, error: 'Endpoint de API no encontrado.' });
  });
}
