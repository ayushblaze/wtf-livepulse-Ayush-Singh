import 'dotenv/config';

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 3001),
  databaseUrl: process.env.DATABASE_URL,
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  wsPath: process.env.WS_PATH || '/ws',
  seedAnchor: process.env.SEED_ANCHOR || '2026-04-02T08:00:00.000Z'
};

if (!env.databaseUrl) {
  throw new Error('DATABASE_URL is required');
}