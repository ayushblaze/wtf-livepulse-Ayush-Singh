import { withTransaction } from '../db/pool.js';
import { computeCapacityBreachRisk, computeRevenueDropRisk, computeZeroCheckinsRisk, shouldAutoResolve } from '../services/anomalyRules.js';

const DETECT_INTERVAL_MS = 30000;

function buildAnomalyPayload(gym, anomalyType, severity, title, description) {
  return {
    gym_id: gym.id,
    anomaly_type: anomalyType,
    severity,
    title,
    description
  };
}

async function upsertAnomaly(client, anomaly, detectedAt) {
  const { rows } = await client.query(
    `INSERT INTO anomalies (gym_id, anomaly_type, severity, title, description, status, detected_at, dismissed_at, resolved_at)
     VALUES ($1, $2, $3, $4, $5, 'open', $6, NULL, NULL)
     ON CONFLICT (gym_id, anomaly_type)
     DO UPDATE SET
       severity = EXCLUDED.severity,
       title = EXCLUDED.title,
       description = EXCLUDED.description,
       status = 'open',
       detected_at = EXCLUDED.detected_at,
       dismissed_at = NULL,
       resolved_at = NULL
     RETURNING *`,
    [anomaly.gym_id, anomaly.anomaly_type, anomaly.severity, anomaly.title, anomaly.description, detectedAt]
  );

  return rows[0];
}

async function resolveAnomaly(client, anomalyId) {
  const { rows } = await client.query(
    `UPDATE anomalies
     SET status = 'resolved',
         resolved_at = NOW()
     WHERE id = $1 AND status = 'open'
     RETURNING *`,
    [anomalyId]
  );

  return rows[0] || null;
}

export function createAnomalyDetectionJob(broadcast) {
  let timer = null;

  async function detectOnce() {
    const detectedAt = new Date();

    await withTransaction(async (client) => {
      const { rows: gyms } = await client.query(`
        SELECT
          g.id,
          g.name,
          g.status,
          g.capacity,
          (
            NOW()::time BETWEEN g.opens_at AND g.closes_at
          ) AS is_within_operating_hours,
          COALESCE(live.current_occupancy, 0) AS current_occupancy,
          COALESCE(live.current_checkins, 0) AS current_checkins,
          COALESCE(live.recent_checkins_2h, 0) AS recent_checkins_2h,
          COALESCE(revenue.today_revenue, 0) AS today_revenue,
          COALESCE(revenue.revenue_7d_average_daily, 0) AS revenue_7d_average_daily,
          COALESCE(revenue.same_day_last_week_revenue, 0) AS same_day_last_week_revenue
        FROM gyms g
        LEFT JOIN LATERAL (
          SELECT
            COUNT(*) FILTER (WHERE c.checked_out_at IS NULL) AS current_occupancy,
            COUNT(*) AS current_checkins,
            COUNT(*) FILTER (WHERE c.checked_in_at >= NOW() - INTERVAL '2 hours') AS recent_checkins_2h
          FROM checkins c
          WHERE c.gym_id = g.id
        ) live ON TRUE
        LEFT JOIN LATERAL (
          SELECT
            COALESCE(SUM(amount) FILTER (WHERE paid_at >= date_trunc('day', NOW())), 0) AS today_revenue,
            COALESCE(SUM(amount) FILTER (WHERE paid_at >= NOW() - INTERVAL '7 days'), 0) / 7 AS revenue_7d_average_daily,
            COALESCE(SUM(amount) FILTER (
              WHERE paid_at >= date_trunc('day', NOW() - INTERVAL '7 days')
                AND paid_at < date_trunc('day', NOW() - INTERVAL '6 days')
            ), 0) AS same_day_last_week_revenue
          FROM payments p
          WHERE p.gym_id = g.id
        ) revenue ON TRUE
        ORDER BY g.id
      `);

      const activeRows = [];

      for (const gym of gyms) {
        const anomalies = [];

        if (computeZeroCheckinsRisk(gym)) {
          anomalies.push(buildAnomalyPayload(gym, 'zero_checkins', 'warning', `${gym.name} has zero check-ins`, `No check-ins were recorded in the last 2 hours during operating hours for ${gym.name}.`));
        }

        if (computeCapacityBreachRisk(gym)) {
          anomalies.push(buildAnomalyPayload(gym, 'capacity_breach', 'critical', `${gym.name} is over 90% capacity`, `${gym.name} is sustaining occupancy above the 90% threshold.`));
        }

        if (computeRevenueDropRisk(gym)) {
          anomalies.push(buildAnomalyPayload(gym, 'revenue_drop', 'warning', `${gym.name} revenue dropped`, `${gym.name} revenue is 30% or more below the same day last week.`));
        }

        for (const anomaly of anomalies) {
          const { rows: existingRows } = await client.query(
            `SELECT id, status
             FROM anomalies
             WHERE gym_id = $1 AND anomaly_type = $2`,
            [anomaly.gym_id, anomaly.anomaly_type]
          );

          const previous = existingRows[0];
          const row = await upsertAnomaly(client, anomaly, detectedAt);
          activeRows.push(row);

          if (!previous || previous.status !== 'open') {
            broadcast('ANOMALY_DETECTED', {
              anomaly_id: row.id,
              gym_id: row.gym_id,
              gym_name: gym.name,
              anomaly_type: row.anomaly_type,
              severity: row.severity,
              message: row.description
            });
          }
        }

        const { rows: existingRows } = await client.query(
          `SELECT id, anomaly_type, status
           FROM anomalies
           WHERE gym_id = $1 AND status = 'open'`,
          [gym.id]
        );

        for (const existing of existingRows) {
          const isStillActive = anomalies.some((anomaly) => anomaly.anomaly_type === existing.anomaly_type);
          if (!isStillActive && shouldAutoResolve(existing.anomaly_type, gym)) {
            const resolved = await resolveAnomaly(client, existing.id);
            if (resolved) {
              broadcast('ANOMALY_RESOLVED', {
                anomaly_id: resolved.id,
                gym_id: resolved.gym_id,
                resolved_at: resolved.resolved_at
              });
            }
          }
        }
      }

      return activeRows;
    });
  }

  function start() {
    if (timer) {
      return { running: true, intervalMs: DETECT_INTERVAL_MS };
    }

    timer = setInterval(() => {
      detectOnce().catch(() => {});
    }, DETECT_INTERVAL_MS);

    return { running: true, intervalMs: DETECT_INTERVAL_MS };
  }

  function stop() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }

    return { running: false, intervalMs: DETECT_INTERVAL_MS };
  }

  return {
    start,
    stop,
    detectOnce,
    status: () => ({ running: Boolean(timer), intervalMs: DETECT_INTERVAL_MS })
  };
}