-- Performance Analysis: EXPLAIN ANALYZE for key queries
-- Targets: occupancy < 0.5ms, revenue < 0.8ms, churn < 1ms, heatmap < 0.3ms

\echo '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'
\echo '📊 CURRENT INDEXES'
\echo '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'

SELECT tablename, indexname, indexdef 
FROM pg_indexes 
WHERE tablename IN ('checkins', 'payments', 'members')
  AND indexname NOT LIKE 'pg_toast%'
ORDER BY tablename, indexname;

\echo ''
\echo '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'
\echo '📈 QUERY 1: Occupancy (target: < 0.5ms)'
\echo '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'

EXPLAIN ANALYZE SELECT
  g.id,
  g.name,
  COALESCE(live.current_occupancy, 0) AS current_occupancy
FROM gyms g
LEFT JOIN LATERAL (
  SELECT COUNT(*) FILTER (WHERE c.checked_out_at IS NULL) AS current_occupancy
  FROM checkins c
  WHERE c.gym_id = g.id
) live ON TRUE
WHERE g.id = 1;

\echo ''
\echo '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'
\echo '📈 QUERY 2: Revenue (target: < 0.8ms)'
\echo '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'

EXPLAIN ANALYZE SELECT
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
WHERE g.id = 1;

\echo ''
\echo '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'
\echo '📈 QUERY 3: Churn (target: < 1ms)'
\echo '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'

EXPLAIN ANALYZE SELECT
  g.id,
  g.name,
  COALESCE(churn.churn_risk_count, 0) AS churn_risk_count
FROM gyms g
LEFT JOIN LATERAL (
  SELECT COUNT(*) AS churn_risk_count
  FROM members m
  WHERE m.gym_id = g.id AND m.churn_risk = TRUE
) churn ON TRUE
WHERE g.id = 1;

\echo ''
\echo '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'
\echo '📈 QUERY 4: Heatmap 7-day (target: < 0.3ms)'
\echo '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'

EXPLAIN ANALYZE SELECT hour_bucket, checkins, open_sessions, revenue
FROM gym_hourly_stats
WHERE gym_id = 1 AND hour_bucket >= NOW() - INTERVAL '7 days'
ORDER BY hour_bucket DESC;
