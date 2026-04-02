const apiBaseUrl = process.env.API_BASE_URL || 'http://localhost:3001';

async function timed(path) {
  const startedAt = performance.now();
  const response = await fetch(`${apiBaseUrl}${path}`);
  await response.json();
  return Math.round(performance.now() - startedAt);
}

async function main() {
  const [gyms, anomalies, revenue] = await Promise.all([
    timed('/api/gyms'),
    timed('/api/anomalies'),
    timed('/api/analytics/cross-gym')
  ]);

  console.log(JSON.stringify({ gyms, anomalies, revenue }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});