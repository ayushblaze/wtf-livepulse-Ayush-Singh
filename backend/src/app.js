import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import { createGymsRouter } from './routes/gyms.js';
import { createAnomaliesRouter } from './routes/anomalies.js';
import { createAnalyticsRouter } from './routes/analytics.js';
import { createSimulatorRouter } from './routes/simulator.js';

export function createApp({ simulator }) {
  const app = express();

  app.use(cors({ origin: env.corsOrigin }));
  app.use(express.json());

  app.get('/healthz', (_req, res) => {
    res.json({ ok: true });
  });

  app.use('/api/gyms', createGymsRouter());
  app.use('/api/anomalies', createAnomaliesRouter());
  app.use('/api/analytics', createAnalyticsRouter());
  app.use('/api/simulator', createSimulatorRouter(simulator));

  app.use((error, _req, res, _next) => {
    res.status(500).json({ error: error.message || 'Internal Server Error' });
  });

  return app;
}