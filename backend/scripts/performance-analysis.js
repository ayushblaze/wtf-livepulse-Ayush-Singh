#!/usr/bin/env node

/**
 * Performance Analysis: Query optimization with EXPLAIN ANALYZE
 * Targets:
 * - occupancy < 0.5ms
 * - revenue < 0.8ms
 * - churn < 1ms
 * - heatmap < 0.3ms
 */

import pg from 'pg';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const { Pool } = pg;
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Wait for DB connection
async function waitForDb(pool, maxRetries = 30) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const client = await pool.connect();
      client.release();
      console.log('✓ Database connected');
      return;
    } catch (e) {
      if (i === maxRetries - 1) throw e;
      await new Promise(r => setTimeout(r, 1000));
    }
  }
}

// Extract execution time from EXPLAIN ANALYZE output
function extractExecutionTime(explainOutput) {
  const match = explainOutput.match(/Execution Time: ([\d.]+) ms/);
  return match ? parseFloat(match[1]) : null;
}

// Run EXPLAIN ANALYZE and capture metrics
async function explainQuery(client, query, params = []) {
  const result = await client.query(`EXPLAIN ANALYZE ${query}`, params);
  const output = result.rows.map(row => row['QUERY PLAN']).join('\n');
  return {
    output,
    executionTime: extractExecutionTime(output),
    plan: output
  };
}

// Get current indexes
async function getCurrentIndexes(client, tableName) {
  const result = await client.query(`
    SELECT indexname, indexdef
    FROM pg_indexes
    WHERE tablename = $1 AND indexname NOT LIKE 'pg_toast%'
    ORDER BY indexname
  `, [tableName]);
  return result.rows;
}

// Main analysis
async function main() {
  const pool = new Pool({
    host: process.env.DB_HOST || process.env.POSTGRES_HOST || 'localhost',
    port: process.env.DB_PORT || process.env.POSTGRES_PORT || 5432,
    database: process.env.DB_NAME || process.env.POSTGRES_DB || 'wtf_livepulse',
    user: process.env.DB_USER || process.env.POSTGRES_USER || 'postgres',
    password: process.env.DB_PASSWORD || process.env.POSTGRES_PASSWORD || 'postgres'
  });

  const client = await pool.connect();

  try {
    console.log('🔍 Performance Analysis - EXPLAIN ANALYZE\n');

    // Wait for DB to be ready
    await waitForDb(pool);

    // Show current indexes
    console.log('📊 Current Indexes:');
    console.log('━'.repeat(60));
    for (const table of ['checkins', 'payments', 'members', 'anomalies']) {
      const indexes = await getCurrentIndexes(client, table);
      console.log(`\n${table}:`);
      indexes.forEach(idx => {
        console.log(`  ${idx.indexname}`);
      });
    }
    console.log();

    // Queries to analyze
    const queries = [
      {
        name: 'Occupancy (current_occupancy from gyms query)',
        query: `
          SELECT
            g.id,
            g.name,
            COALESCE(live.current_occupancy, 0) AS current_occupancy
          FROM gyms g
          LEFT JOIN LATERAL (
            SELECT COUNT(*) FILTER (WHERE c.checked_out_at IS NULL) AS current_occupancy
            FROM checkins c
            WHERE c.gym_id = g.id
          ) live ON TRUE
          WHERE g.id = $1
        `,
        params: [1],
        target: 0.5
      },
      {
        name: 'Revenue (today_revenue from gyms query)',
        query: `
          SELECT
            g.id,
            g.name,
            COALESCE(rev.today_revenue, 0) AS today_revenue
          FROM gyms g
          LEFT JOIN LATERAL (
            SELECT COALESCE(SUM(amount), 0) AS today_revenue
            FROM payments p
            WHERE p.gym_id = g.id
              AND p.paid_at >= date_trunc('day', NOW())
          ) rev ON TRUE
          WHERE g.id = $1
        `,
        params: [1],
        target: 0.8
      },
      {
        name: 'Churn (churn_risk_count from gyms query)',
        query: `
          SELECT
            g.id,
            g.name,
            COALESCE(churn.churn_risk_count, 0) AS churn_risk_count
          FROM gyms g
          LEFT JOIN LATERAL (
            SELECT COUNT(*) AS churn_risk_count
            FROM members m
            WHERE m.gym_id = g.id AND m.churn_risk = TRUE
          ) churn ON TRUE
          WHERE g.id = $1
        `,
        params: [1],
        target: 1.0
      },
      {
        name: 'Heatmap (7-day stats)',
        query: `
          SELECT hour_bucket, checkins, open_sessions, revenue
          FROM gym_hourly_stats
          WHERE gym_id = $1 AND hour_bucket >= NOW() - INTERVAL '7 days'
          ORDER BY hour_bucket DESC
        `,
        params: [1],
        target: 0.3
      }
    ];

    // Analyze each query
    const results = [];
    for (const q of queries) {
      console.log(`\n📈 Query: ${q.name}`);
      console.log('━'.repeat(60));
      console.log(`Target: < ${q.target}ms`);
      console.log();

      const analysis = await explainQuery(client, q.query, q.params);

      // Print plan (first 30 lines)
      const lines = analysis.plan.split('\n').slice(0, 30);
      lines.forEach(line => console.log(`  ${line}`));

      console.log(`\n⏱️  Execution Time: ${analysis.executionTime?.toFixed(3)}ms`);
      const status = analysis.executionTime < q.target ? '✅' : '⚠️';
      console.log(`${status} Status: ${analysis.executionTime < q.target ? 'PASS' : 'FAIL'}`);

      results.push({
        name: q.name,
        executionTime: analysis.executionTime,
        target: q.target,
        pass: analysis.executionTime < q.target,
        plan: analysis.plan
      });
    }

    // Summary
    console.log('\n\n📋 Performance Summary');
    console.log('━'.repeat(60));
    results.forEach(r => {
      const status = r.pass ? '✅' : '⚠️';
      console.log(`${status} ${r.name.padEnd(50)} ${r.executionTime?.toFixed(3)}ms / ${r.target}ms`);
    });

    const passCount = results.filter(r => r.pass).length;
    const totalCount = results.length;
    console.log(`\n📊 Result: ${passCount}/${totalCount} queries meet targets`);

    // Save detailed report
    const reportPath = path.join(__dirname, '.', 'performance-report.json');
    await fs.writeFile(reportPath, JSON.stringify(results, null, 2));
    console.log(`\n💾 Detailed report saved to: ${reportPath}`);

    // Generate recommendations
    console.log('\n\n🔧 Index Recommendations');
    console.log('━'.repeat(60));
    printRecommendations(results);

  } finally {
    client.release();
    await pool.end();
  }
}

function printRecommendations(results) {
  console.log(`
CURRENT INDEXES (already optimized):
1. idx_checkins_gym_checked_in_at(gym_id, checked_in_at DESC)
   └─ Supports: occupancy lookup, recent checkins filtering

2. idx_payments_gym_paid_at(gym_id, paid_at DESC)
   └─ Supports: revenue/payment aggregations, date filtering

3. idx_members_churn_risk(gym_id, last_checkin_at DESC) WHERE churn_risk = TRUE
   └─ Supports: churn risk filtering by gym

4. idx_gym_hourly_stats_unique(gym_id, hour_bucket)
   └─ Supports: heatmap materialized view lookups (fastest)

If performance targets not met, consider:
- ANALYZE table; (update statistics)
- Increasing work_mem for sort operations
- Partitioning large tables by gym_id
- Query rewrite: combine lateral joins into single scan
  `);
}

main().catch(err => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
