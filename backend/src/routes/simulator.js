import { Router } from 'express';

export function createSimulatorRouter(simulator) {
  const router = Router();

  router.post('/start', (req, res) => {
    if (req.body?.speed) {
      simulator.setSpeed(req.body.speed);
    }
    const state = simulator.start();
    res.json({ data: { ...state, status: 'running', speed: state.speedMultiplier } });
  });

  router.post('/stop', (_req, res) => {
    const state = simulator.stop();
    res.json({ data: { ...state, status: 'paused', speed: state.speedMultiplier } });
  });

  router.post('/reset', async (_req, res, next) => {
    try {
      const data = await simulator.reset();
      res.json({ data });
    } catch (error) {
      next(error);
    }
  });

  router.patch('/speed', (req, res) => {
    const data = simulator.setSpeed(req.body?.speedMultiplier || 1);
    res.json({ data });
  });

  router.get('/status', (_req, res) => {
    res.json({ data: simulator.status() });
  });

  return router;
}