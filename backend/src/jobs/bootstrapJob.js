import { bootstrapDatabase, refreshMaterializedView } from '../db/bootstrap.js';
import { withTransaction } from '../db/pool.js';

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableBootstrapError(error) {
  return ['ECONNREFUSED', 'ETIMEDOUT', 'ENOTFOUND'].includes(error?.code);
}

export async function initializeDatabase(anchorIso) {
  const maxAttempts = 30;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      await withTransaction(async (client) => {
        await bootstrapDatabase(client);
        await refreshMaterializedView(client);
      });
      return;
    } catch (error) {
      if (!isRetryableBootstrapError(error) || attempt === maxAttempts) {
        throw error;
      }

      await delay(2000);
    }
  }
}