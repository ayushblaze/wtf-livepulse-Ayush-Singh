export const queries = {
  gyms: `
    SELECT
      g.id,
      g.name,
      g.city,
      g.status,
      g.capacity,
      g.opens_at,
      g.closes_at,
      COALESCE(live.current_occupancy, 0) AS current_occupancy,
      COALESCE(live.open_checkins, 0) AS open_checkins,
      COALESCE(rev.today_revenue, 0) AS today_revenue,
      COALESCE(churn.churn_risk_count, 0) AS churn_risk_count
    FROM gyms g
    LEFT JOIN LATERAL (
      SELECT COUNT(*) AS current_occupancy, COUNT(*) AS open_checkins
      FROM checkins c
      WHERE c.gym_id = g.id AND c.checked_out_at IS NULL
    ) live ON TRUE
    LEFT JOIN LATERAL (
      SELECT COALESCE(SUM(amount), 0) AS today_revenue
      FROM payments p
      WHERE p.gym_id = g.id
        AND p.paid_at >= date_trunc('day', NOW())
    ) rev ON TRUE
    LEFT JOIN LATERAL (
      SELECT COUNT(*) AS churn_risk_count
      FROM members m
      WHERE m.gym_id = g.id AND m.churn_risk = TRUE
    ) churn ON TRUE
    ORDER BY g.id
  `,
  gymLive: `
    SELECT
      g.id,
      g.name,
      g.capacity,
      COALESCE(live.checked_in, 0) AS checked_in,
      COALESCE(live.open_sessions, 0) AS open_sessions,
      COALESCE(rev.today_revenue, 0) AS today_revenue,
      COALESCE(rev.payment_count, 0) AS payment_count,
      COALESCE(anomalies.open_anomalies, 0) AS open_anomalies
    FROM gyms g
    LEFT JOIN LATERAL (
      SELECT 
        (SELECT COUNT(*) FROM checkins c WHERE c.gym_id = g.id AND c.checked_in_at >= NOW() - INTERVAL '24 hours') AS checked_in,
        (SELECT COUNT(*) FROM checkins c WHERE c.gym_id = g.id AND c.checked_out_at IS NULL) AS open_sessions
    ) live ON TRUE
    LEFT JOIN LATERAL (
      SELECT COALESCE(SUM(amount), 0) AS today_revenue, COUNT(*) AS payment_count
      FROM payments p
      WHERE p.gym_id = g.id
        AND p.paid_at >= date_trunc('day', NOW())
    ) rev ON TRUE
    LEFT JOIN LATERAL (
      SELECT COUNT(*) AS open_anomalies
      FROM anomalies a
      WHERE a.gym_id = g.id AND a.dismissed_at IS NULL
    ) anomalies ON TRUE
    WHERE g.id = $1
  `,
  gymRecentEvents: `
    SELECT *
    FROM (
      SELECT
        c.checked_in_at AS event_time,
        'checkin'::text AS event_type,
        c.gym_id,
        g.name AS gym_name,
        m.name AS member_name,
        NULL::numeric AS amount,
        NULL::text AS plan_type
      FROM checkins c
      JOIN gyms g ON g.id = c.gym_id
      JOIN members m ON m.id = c.member_id
      WHERE c.gym_id = $1

      UNION ALL

      SELECT
        c.checked_out_at AS event_time,
        'checkout'::text AS event_type,
        c.gym_id,
        g.name AS gym_name,
        m.name AS member_name,
        NULL::numeric AS amount,
        NULL::text AS plan_type
      FROM checkins c
      JOIN gyms g ON g.id = c.gym_id
      JOIN members m ON m.id = c.member_id
      WHERE c.gym_id = $1 AND c.checked_out_at IS NOT NULL

      UNION ALL

      SELECT
        p.paid_at AS event_time,
        'payment'::text AS event_type,
        p.gym_id,
        g.name AS gym_name,
        m.name AS member_name,
        p.amount,
        p.plan_type
      FROM payments p
      JOIN gyms g ON g.id = p.gym_id
      JOIN members m ON m.id = p.member_id
      WHERE p.gym_id = $1
    ) events
    ORDER BY event_time DESC
    LIMIT 20
  `,
  gymAnalytics: `
    SELECT
      g.id,
      g.name,
      g.city,
      g.capacity,
      COALESCE(checkins.checkins_30d, 0) AS checkins_30d,
      COALESCE(checkins.open_checkins, 0) AS open_checkins,
      COALESCE(revenue.revenue_30d, 0) AS revenue_30d,
      COALESCE(checkins.avg_session_minutes, 0) AS avg_session_minutes,
      COALESCE(churn.churn_risk_members, 0) AS churn_risk_members
    FROM gyms g
    LEFT JOIN LATERAL (
      SELECT
        COUNT(*) AS checkins_30d,
        COUNT(*) FILTER (WHERE c.checked_out_at IS NULL) AS open_checkins,
        COALESCE(AVG(c.session_minutes), 0) AS avg_session_minutes
      FROM checkins c
      WHERE c.gym_id = g.id
        AND c.checked_in_at >= NOW() - ($2::int || ' days')::interval
    ) checkins ON TRUE
    LEFT JOIN LATERAL (
      SELECT COALESCE(SUM(amount), 0) AS revenue_30d
      FROM payments p
      WHERE p.gym_id = g.id
        AND p.paid_at >= NOW() - ($2::int || ' days')::interval
    ) revenue ON TRUE
    LEFT JOIN LATERAL (
      SELECT COUNT(*) AS churn_risk_members
      FROM members m2
      WHERE m2.gym_id = g.id
        AND m2.churn_risk = TRUE
    ) churn ON TRUE
    WHERE g.id = $1
  `,
  gymRevenueByPlan: `
    SELECT
      plan_type,
      COALESCE(SUM(amount), 0) AS revenue
    FROM payments
    WHERE gym_id = $1
      AND paid_at >= NOW() - ($2::int || ' days')::interval
    GROUP BY plan_type
  `,
  gymNewRenewalRatio: `
    SELECT
      COALESCE(SUM(CASE WHEN payment_type = 'new' THEN 1 ELSE 0 END), 0) AS new_count,
      COALESCE(SUM(CASE WHEN payment_type = 'renewal' THEN 1 ELSE 0 END), 0) AS renewal_count
    FROM payments
    WHERE gym_id = $1
      AND paid_at >= NOW() - ($2::int || ' days')::interval
  `,
  gymChurnRiskMembers: `
    SELECT
      id,
      name,
      last_checkin_at,
      CASE
        WHEN last_checkin_at < NOW() - INTERVAL '60 days' THEN 'critical'
        ELSE 'high'
      END AS risk_level
    FROM members
    WHERE gym_id = $1
      AND status = 'active'
      AND last_checkin_at < NOW() - INTERVAL '45 days'
    ORDER BY last_checkin_at ASC
    LIMIT 50
  `,
  gymHeatmap: `
    SELECT hour_bucket, checkins, open_sessions, revenue
    FROM gym_hourly_stats
    WHERE gym_id = $1 AND hour_bucket >= NOW() - INTERVAL '7 days'
    ORDER BY hour_bucket DESC
  `,
  anomalies: `
    SELECT id, gym_id, anomaly_type, severity, title, description, status, detected_at, resolved_at, dismissed_at, dismissed_by
    FROM anomalies
    WHERE status = 'open' AND dismissed_at IS NULL
      AND ($1::text IS NULL OR gym_id::text = $1)
      AND ($2::text IS NULL OR severity = $2)
    ORDER BY severity DESC, detected_at DESC
  `,
  anomalyById: `
    SELECT id, gym_id, anomaly_type, severity, title, description, status, detected_at, resolved_at, dismissed_at, dismissed_by
    FROM anomalies
    WHERE id = $1
  `,
  dismissAnomaly: `
    UPDATE anomalies
    SET status = 'dismissed',
        dismissed_at = NOW(),
        resolved_at = NOW(),
        dismissed_by = $2
    WHERE id = $1
    RETURNING id, gym_id, anomaly_type, severity, title, description, status, detected_at, resolved_at, dismissed_at, dismissed_by
  `,
  crossGymRevenue: `
    SELECT
      g.id,
      g.name,
      g.city,
      COALESCE(SUM(p.amount), 0) AS revenue_30d,
      COUNT(DISTINCT p.member_id) AS paying_members,
      COALESCE(stats.peak_hour_occupancy, 0) AS peak_hour_occupancy
    FROM gyms g
    LEFT JOIN payments p ON p.gym_id = g.id AND p.paid_at >= NOW() - INTERVAL '30 days'
    LEFT JOIN LATERAL (
      SELECT MAX(open_sessions) AS peak_hour_occupancy
      FROM gym_hourly_stats s
      WHERE s.gym_id = g.id
    ) stats ON TRUE
    GROUP BY g.id, stats.peak_hour_occupancy
    ORDER BY revenue_30d DESC, g.id
  `
};