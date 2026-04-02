import { pool } from '../db/pool.js';
import { queries } from '../db/queries.js';

export async function listGyms() {
  const { rows } = await pool.query(queries.gyms);
  return rows;
}

export async function getGymLive(gymId) {
  const [liveResult, eventsResult] = await Promise.all([
    pool.query(queries.gymLive, [gymId]),
    pool.query(queries.gymRecentEvents, [gymId])
  ]);

  const row = liveResult.rows[0] || null;
  if (!row) {
    return null;
  }

  const recentEvents = eventsResult.rows.map((event) => ({
    type: event.event_type,
    timestamp: event.event_time,
    gym_id: event.gym_id,
    gym_name: event.gym_name,
    member_name: event.member_name,
    amount: event.amount ? Number(event.amount) : null,
    plan_type: event.plan_type
  }));

  return {
    ...row,
    current_occupancy: Number(row.open_sessions || 0),
    recent_events: recentEvents
  };
}

export async function getGymAnalytics(gymId, dateRange = '30d') {
  const rangeDays = {
    '7d': 7,
    '30d': 30,
    '90d': 90
  }[dateRange] || 30;

  const [analyticsResult, heatmapResult, revenueByPlanResult, ratioResult, churnRiskMembersResult] = await Promise.all([
    pool.query(queries.gymAnalytics, [gymId, rangeDays]),
    pool.query(queries.gymHeatmap, [gymId]),
    pool.query(queries.gymRevenueByPlan, [gymId, rangeDays]),
    pool.query(queries.gymNewRenewalRatio, [gymId, rangeDays]),
    pool.query(queries.gymChurnRiskMembers, [gymId])
  ]);

  const analytics = analyticsResult.rows[0] || null;
  if (!analytics) {
    return null;
  }

  const heatmap = heatmapResult.rows.map((row) => ({
    hourBucket: row.hour_bucket,
    checkins: Number(row.checkins || 0),
    openSessions: Number(row.open_sessions || 0),
    revenue: Number(row.revenue || 0)
  }));

  const revenueByPlan = {
    monthly: 0,
    quarterly: 0,
    annual: 0
  };

  for (const row of revenueByPlanResult.rows) {
    if (row.plan_type in revenueByPlan) {
      revenueByPlan[row.plan_type] = Number(row.revenue || 0);
    }
  }

  const ratioRow = ratioResult.rows[0] || { new_count: 0, renewal_count: 0 };
  const newCount = Number(ratioRow.new_count || 0);
  const renewalCount = Number(ratioRow.renewal_count || 0);
  const totalSales = Math.max(1, newCount + renewalCount);

  const revenueBreakdown = {
    newMembers: Number((Number(analytics.revenue_30d || 0) * (newCount / totalSales)).toFixed(2)),
    renewals: Number((Number(analytics.revenue_30d || 0) * (renewalCount / totalSales)).toFixed(2))
  };

  const donut = {
    newMembers: newCount,
    renewals: renewalCount
  };

  const churnRiskMembers = churnRiskMembersResult.rows.map((member) => ({
    id: member.id,
    name: member.name,
    last_checkin_at: member.last_checkin_at,
    risk_level: member.risk_level
  }));

  return {
    ...analytics,
    checkins_30d: Number(analytics.checkins_30d || 0),
    open_checkins: Number(analytics.open_checkins || 0),
    revenue_30d: Number(analytics.revenue_30d || 0),
    avg_session_minutes: Number(analytics.avg_session_minutes || 0),
    churn_risk_members: Number(analytics.churn_risk_members || 0),
    heatmap,
    revenue_by_plan: revenueByPlan,
    new_vs_renewal_ratio: {
      new_members_pct: Number(((newCount / totalSales) * 100).toFixed(2)),
      renewal_members_pct: Number(((renewalCount / totalSales) * 100).toFixed(2)),
      new_count: newCount,
      renewal_count: renewalCount
    },
    churn_risk_list: churnRiskMembers,
    revenueBreakdown,
    donut
  };
}

export async function listAnomalies({ gymId = null, severity = null } = {}) {
  const { rows } = await pool.query(queries.anomalies, [gymId, severity]);
  return rows;
}

export async function getAnomalyById(anomalyId) {
  const { rows } = await pool.query(queries.anomalyById, [anomalyId]);
  return rows[0] || null;
}

export async function dismissAnomaly(anomalyId, dismissedBy = 'ops') {
  const { rows } = await pool.query(queries.dismissAnomaly, [anomalyId, dismissedBy]);
  return rows[0] || null;
}

export async function getCrossGymRevenue() {
  const { rows } = await pool.query(queries.crossGymRevenue);
  return rows;
}