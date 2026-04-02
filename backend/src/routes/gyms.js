import { Router } from 'express';
import { getGymAnalytics, getGymLive, listGyms } from '../services/analyticsService.js';

function parseGymId(value) {
  return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value.trim())
    ? value.trim()
    : null;
}

function parseDateRange(value) {
  return ['7d', '30d', '90d'].includes(value) ? value : '30d';
}

export function createGymsRouter() {
  const router = Router();

  router.get('/', async (_req, res, next) => {
    try {
      res.json({ data: await listGyms() });
    } catch (error) {
      next(error);
    }
  });

  router.get('/:id/live', async (req, res, next) => {
    try {
      const gymId = parseGymId(req.params.id);
      if (!gymId) {
        return res.status(400).json({ error: 'Invalid gym id' });
      }

      const data = await getGymLive(gymId);
      if (!data) {
        return res.status(404).json({ error: 'Gym not found' });
      }

      res.json({ data });
    } catch (error) {
      next(error);
    }
  });

  router.get('/:id/analytics', async (req, res, next) => {
    try {
      const gymId = parseGymId(req.params.id);
      if (!gymId) {
        return res.status(400).json({ error: 'Invalid gym id' });
      }

      const data = await getGymAnalytics(gymId, parseDateRange(req.query.dateRange));
      if (!data) {
        return res.status(404).json({ error: 'Gym not found' });
      }

      res.json({ data });
    } catch (error) {
      next(error);
    }
  });

  return router;
}