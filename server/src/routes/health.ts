import { Router } from 'express';
import { isDbConnected } from '../db/connect.js';

export const healthRouter = Router();

healthRouter.get('/', (_req, res) => {
  const dbConnected = isDbConnected();
  res.status(dbConnected ? 200 : 503).json({
    status: dbConnected ? 'ok' : 'degraded',
    db: dbConnected ? 'connected' : 'disconnected',
  });
});
