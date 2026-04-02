import { listAnomalies, dismissAnomaly } from './analyticsService.js';

export async function resolveAnomaly(anomalyId, dismissedBy) {
  return dismissAnomaly(anomalyId, dismissedBy);
}

export async function getAnomalySummary() {
  const anomalies = await listAnomalies();
  return {
    total: anomalies.length,
    open: anomalies.filter((anomaly) => !anomaly.dismissed_at).length,
    critical: anomalies.filter((anomaly) => anomaly.severity === 'critical' && !anomaly.dismissed_at).length,
    anomalies
  };
}