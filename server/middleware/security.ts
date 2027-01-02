import path from 'path';
import type { NextFunction, Request, Response } from 'express';

/**
 * Normaliza una ruta y verifica que permanezca estrictamente dentro de baseDir
 * (evita path traversal con "../" o prefijos de directorio ambiguos).
 */
export function assertInsideDir(baseDir: string, targetPath: string): string {
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(targetPath);
  if (!resolvedTarget.startsWith(resolvedBase + path.sep)) {
    throw new Error('Ruta de archivo no permitida.');
  }
  return resolvedTarget;
}

/**
 * Limpia el nombre de archivo mostrado al usuario para descargas/metadatos.
 */
export function sanitizeDisplayName(rawName: unknown): string {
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

/**
 * Verifica que las mutaciones provengan del mismo origen mediante cabecera explícita.
 */
export function isSameOriginMutation(req: Request): boolean {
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

/**
 * Cabeceras seguras para respuestas /api (sin X-Frame-Options para permitir vista previa iframe).
 */
export function apiSecurityHeaders(_req: Request, res: Response, next: NextFunction): void {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
}
