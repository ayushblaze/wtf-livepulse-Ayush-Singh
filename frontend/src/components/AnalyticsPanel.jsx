import { HeatmapGrid } from './HeatmapGrid.jsx';
import { DonutChart } from './DonutChart.jsx';

export function AnalyticsPanel({ analytics }) {
  if (!analytics) {
    return (
      <section className="card panel">
        <h3>Analytics</h3>
        <p>Select a gym to view analytics.</p>
      </section>
    );
  }

  return (
    <section className="card panel analytics-panel">
      <div className="card-header">
        <div>
          <h3>{analytics.name} analytics</h3>
          <p>{analytics.city}</p>
        </div>
      </div>

      <div className="analytics-grid">
        <div className="mini-card">
          <span>7-day heatmap</span>
          <HeatmapGrid heatmap={analytics.heatmap || []} />
        </div>

        <div className="mini-card">
          <span>Revenue breakdown</span>
          <div className="breakdown-row"><strong>Monthly</strong><span>INR {Number(analytics.revenue_by_plan?.monthly || 0).toLocaleString('en-IN')}</span></div>
          <div className="breakdown-row"><strong>Quarterly</strong><span>INR {Number(analytics.revenue_by_plan?.quarterly || 0).toLocaleString('en-IN')}</span></div>
          <div className="breakdown-row"><strong>Annual</strong><span>INR {Number(analytics.revenue_by_plan?.annual || 0).toLocaleString('en-IN')}</span></div>
          <div className="breakdown-row"><strong>New</strong><span>₹{Number(analytics.revenueBreakdown?.newMembers || 0).toLocaleString('en-IN')}</span></div>
          <div className="breakdown-row"><strong>Renewal</strong><span>₹{Number(analytics.revenueBreakdown?.renewals || 0).toLocaleString('en-IN')}</span></div>
          <DonutChart data={analytics.donut || {}} />
        </div>

        <div className="mini-card">
          <span>Churn risk</span>
          <div className="big-number">{analytics.churn_risk_members}</div>
          <p>Members with inactivity risk over the 30-day window.</p>
        </div>

        <div className="mini-card">
          <span>Session quality</span>
          <div className="metric-row"><span>Check-ins</span><strong>{analytics.checkins_30d}</strong></div>
          <div className="metric-row"><span>Open</span><strong>{analytics.open_checkins}</strong></div>
          <div className="metric-row"><span>Avg mins</span><strong>{Math.round(analytics.avg_session_minutes)}</strong></div>
        </div>
      </div>
    </section>
  );
}