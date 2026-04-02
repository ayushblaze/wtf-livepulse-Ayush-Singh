import { Router } from 'express';
import { getCrossGymRevenue } from '../services/analyticsService.js';

export function createAnalyticsRouter() {
  const router = Router();

  router.get('/cross-gym', async (_req, res, next) => {
    try {
      res.json({ data: await getCrossGymRevenue() });
    } catch (error) {
      next(error);
    }
  });

  return router;
}