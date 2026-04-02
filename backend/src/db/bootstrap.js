import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const initSqlDirectory = resolve(process.cwd(), 'src/db/init');

export async function bootstrapDatabase(client) {
  const entries = await readdir(initSqlDirectory);
  const sqlFiles = entries.filter((name) => name.endsWith('.sql')).sort();

  for (const fileName of sqlFiles) {
    const sql = await readFile(resolve(initSqlDirectory, fileName), 'utf8');
    await client.query(sql);
  }
}

export async function refreshMaterializedView(client) {
  await client.query('REFRESH MATERIALIZED VIEW gym_hourly_stats');
}