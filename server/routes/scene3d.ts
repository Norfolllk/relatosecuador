import express, { Router } from 'express';
import { SERVER_LIMITS } from '../config/env.ts';
import { handleScene3dAnalyze } from '../../scene3dAnalyze.ts';

export const scene3dRouter = Router();

scene3dRouter.post(
  '/scene3d/analyze',
  express.json({ limit: SERVER_LIMITS.MAX_JSON_ANALYZE_LIMIT }),
  handleScene3dAnalyze
);
