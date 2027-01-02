import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { SERVER_ENV, SERVER_PATHS } from './server/config/env.ts';
import { registerApiRoutes } from './server/index.ts';

function resolveListenOptions(): { port: number; host: string } {
  const args = process.argv.slice(2);
  let port = SERVER_ENV.PORT;
  let host = '0.0.0.0';

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if ((arg === '--port' || arg === '-p') && args[i + 1]) {
      const parsed = Number(args[i + 1]);
      if (Number.isInteger(parsed) && parsed > 0 && parsed < 65536) {
        port = parsed;
      }
      i++;
    } else if (arg.startsWith('--port=')) {
      const parsed = Number(arg.slice('--port='.length));
      if (Number.isInteger(parsed) && parsed > 0 && parsed < 65536) {
        port = parsed;
      }
    } else if (arg === '--host' && args[i + 1]) {
      host = args[i + 1];
      i++;
    } else if (arg.startsWith('--host=')) {
      host = arg.slice('--host='.length);
    }
  }

  return { port, host };
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);

  // Registra todas las rutas backend modularizadas bajo server/
  registerApiRoutes(app);

  if (SERVER_ENV.IS_PROD) {
    app.use(express.static(SERVER_PATHS.DIST_DIR));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(SERVER_PATHS.DIST_DIR, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const { port, host } = resolveListenOptions();
  const server = app.listen(port, host, () => {
    console.log(`Server listening on http://localhost:${port}`);
  });

  server.on('error', (err) => {
    console.error('HTTP server error:', err);
    process.exit(1);
  });

  const shutdown = () => {
    server.close(() => process.exit(0));
  };
  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
