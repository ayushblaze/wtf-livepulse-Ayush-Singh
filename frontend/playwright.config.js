import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: process.env.E2E_BASE_URL || 'http://localhost:3000',
    headless: true
  },
  webServer: {
    command: 'npm run dev -- --host 0.0.0.0',
    port: 5173,
    reuseExistingServer: true,
    timeout: 120000
  }
});