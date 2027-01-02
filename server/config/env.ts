import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config({ quiet: true });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/** Raíz absoluta del proyecto (server/config -> ../../) */
export const ROOT_DIR = path.resolve(__dirname, '..', '..');

export const SERVER_ENV = {
  PORT: Number(process.env.PORT) || 3000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  IS_PROD: process.env.NODE_ENV === 'production',
  HAS_GEMINI_KEY: Boolean(process.env.GEMINI_API_KEY?.trim()),
  APP_URL: process.env.APP_URL?.trim() || '',
} as const;

export const SERVER_PATHS = {
  ROOT_DIR,
  PUBLIC_DIR: path.resolve(ROOT_DIR, 'public'),
  PUBLIC_ASSETS_DIR: path.resolve(ROOT_DIR, 'public', 'assets', 'aistudio'),
  MAPA_3D_DIR: path.resolve(ROOT_DIR, 'public', 'assets', 'mapa-3d'),
  MAPA_3D_MANIFEST_FILE: path.resolve(ROOT_DIR, 'public', 'assets', 'mapa-3d', 'manifest.json'),
  GALERIA_DIR: path.resolve(ROOT_DIR, 'public', 'assets', 'galeria'),
  GALERIA_MANIFEST_FILE: path.resolve(ROOT_DIR, 'public', 'assets', 'galeria', 'manifest.json'),
  MEDIATECA_DIR: path.resolve(ROOT_DIR, 'public', 'assets', 'mediateca'),
  MEDIATECA_MANIFEST_FILE: path.resolve(ROOT_DIR, 'public', 'assets', 'mediateca', 'manifest.json'),
  FALTANTES_MD_FILE: path.resolve(ROOT_DIR, 'public', 'assets', 'aistudio', 'faltantes-portal_cc57366c.md'),
  FIREBASE_CONFIG_FILE: path.resolve(ROOT_DIR, 'firebase-applet-config.json'),
  DIST_DIR: path.resolve(ROOT_DIR, 'dist'),
  DIST_ASSETS_DIR: path.resolve(ROOT_DIR, 'dist', 'assets', 'aistudio'),
} as const;

export const SERVER_LIMITS = {
  MAX_HTML_BYTES: 45 * 1024 * 1024,
  MAX_JSON_ANALYZE_LIMIT: '25mb',
  MAX_MEDIATECA_LIMIT: 500,
  DEFAULT_MEDIATECA_LIMIT: 100,
} as const;
