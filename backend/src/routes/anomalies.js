import { Router } from 'express';
import { dismissAnomaly, getAnomalyById, listAnomalies } from '../services/analyticsService.js';

function parseAnomalyId(value) {
  return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value.trim())
    ? value.trim()
    : null;
}

export function createAnomaliesRouter() {
  const router = Router();

  router.get('/', async (_req, res, next) => {
    try {
      const gymId = typeof _req.query.gym_id === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(_req.query.gym_id.trim()) ? _req.query.gym_id.trim() : null;
      const severity = ['warning', 'critical'].includes(_req.query.severity) ? _req.query.severity : null;
      res.json({ data: await listAnomalies({ gymId, severity }) });
    } catch (error) {
      next(error);
    }
  });

  router.patch('/:id/dismiss', async (req, res, next) => {
    try {
      const anomalyId = parseAnomalyId(req.params.id);
      if (!anomalyId) {
        return res.status(400).json({ error: 'Invalid anomaly id' });
      }

      const anomaly = await getAnomalyById(anomalyId);
      if (!anomaly) {
        return res.status(404).json({ error: 'Anomaly not found' });
      }

      if (anomaly.severity === 'critical') {
        return res.status(403).json({ error: 'Critical anomalies cannot be dismissed' });
      }

      const data = await dismissAnomaly(anomalyId, req.body?.dismissedBy || 'ops');
      res.json({ data });
    } catch (error) {
      next(error);
    }
  });

  return router;
}