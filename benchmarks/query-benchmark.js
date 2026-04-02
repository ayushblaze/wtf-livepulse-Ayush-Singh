#!/usr/bin/env node

/**
 * Query Performance Benchmarking
 * Validates queries meet target latencies
 */

async function runBenchmarks() {
  const baseUrl = process.env.API_BASE_URL || 'http://localhost:3001';

  const gymsResponse = await fetch(`${baseUrl}/api/gyms`);
  const gymsPayload = await gymsResponse.json();
  const benchmarkGymId = gymsPayload.data?.[0]?.id;

  if (!benchmarkGymId) {
    throw new Error('No gym ids available for benchmark run');
  }
  
  console.log('\n📊 QUERY PERFORMANCE BENCHMARKS');
  console.log('━'.repeat(70));
  
  const queries = [
    { endpoint: '/api/gyms', target: 0.5, description: 'All gyms with occupancy/revenue/churn' },
    { endpoint: `/api/gyms/${benchmarkGymId}/live`, target: 0.8, description: 'Single gym live metrics' },
    { endpoint: '/api/analytics/cross-gym', target: 1.0, description: 'Cross-gym revenue' },
    { endpoint: `/api/gyms/${benchmarkGymId}/analytics`, target: 1.5, description: 'Gym heatmap + analytics' },
  ];
  
  const results = [];
  
  for (const q of queries) {
    try {
      const start = performance.now();
      const res = await fetch(`${baseUrl}${q.endpoint}`);
      await res.json();
      const time = performance.now() - start;
      
      const pass = time < q.target;
      const status = pass ? '✅' : '⚠️';
      console.log(`${status} GET ${q.endpoint.padEnd(35)} ${time.toFixed(2).padStart(7)}ms / ${q.target}ms`);
      results.push({ query: q.endpoint, time, target: q.target, pass });
    } catch (err) {
      console.log(`❌ GET ${q.endpoint.padEnd(35)} ERROR: ${err.message}`);
    }
  }
  
  console.log('\n' + '━'.repeat(70));
  const passed = results.filter(r => r.pass).length;
  console.log(`📈 Result: ${passed}/${results.length} queries meet latency targets\n`);
  
  // Return exit code based on pass/fail
  process.exit(passed === results.length ? 0 : 1);
}

runBenchmarks().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
