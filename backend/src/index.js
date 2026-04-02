import http from 'node:http';
import { env } from './config/env.js';
import { createApp } from './app.js';
import { createRealtimeServer } from './websocket/server.js';
import { createSimulator } from './services/simulatorService.js';
import { initializeDatabase } from './jobs/bootstrapJob.js';
import { createAnomalyDetectionJob } from './jobs/anomalyDetectionJob.js';

let broadcast = () => {};
const simulator = createSimulator((type, payload) => broadcast(type, payload));
const app = createApp({ simulator });
const server = http.createServer(app);
const realtime = createRealtimeServer(server, { path: env.wsPath });
const anomalyDetector = createAnomalyDetectionJob((type, payload) => broadcast(type, payload));
broadcast = realtime.broadcast;

async function main() {
  await initializeDatabase(env.seedAnchor);

  server.listen(env.port, () => {
    simulator.start();
    anomalyDetector.start();
    anomalyDetector.detectOnce().catch(() => {});
    console.log(`WTF LivePulse backend listening on ${env.port}`);
  });
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});