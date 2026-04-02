import {
  computeCapacityBreachRisk,
  computeRevenueDropRisk,
  computeZeroCheckinsRisk,
  shouldAutoResolve
} from '../../src/services/anomalyRules.js';

describe('anomaly rules', () => {
  test('detects zero check-ins during active operating hours', () => {
    expect(computeZeroCheckinsRisk({ status: 'active', is_within_operating_hours: true, recent_checkins_2h: 0 })).toBe(true);
    expect(computeZeroCheckinsRisk({ status: 'active', is_within_operating_hours: false, recent_checkins_2h: 0 })).toBe(false);
    expect(computeZeroCheckinsRisk({ status: 'inactive', is_within_operating_hours: true, recent_checkins_2h: 0 })).toBe(false);
  });

  test('detects capacity breach at 90 percent and above', () => {
    expect(computeCapacityBreachRisk({ capacity: 300, current_occupancy: 270 })).toBe(true);
    expect(computeCapacityBreachRisk({ capacity: 300, current_occupancy: 269 })).toBe(false);
  });

  test('detects revenue drop against same day last week', () => {
    expect(computeRevenueDropRisk({ today_revenue: 200, same_day_last_week_revenue: 600 })).toBe(true);
    expect(computeRevenueDropRisk({ today_revenue: 500, same_day_last_week_revenue: 600 })).toBe(false);
    expect(computeRevenueDropRisk({ today_revenue: 100, same_day_last_week_revenue: 0 })).toBe(false);
  });

  test('auto-resolve conditions are enforced correctly', () => {
    expect(shouldAutoResolve('zero_checkins', { recent_checkins_2h: 1 })).toBe(true);
    expect(shouldAutoResolve('capacity_breach', { current_occupancy: 250, capacity: 300 })).toBe(true);
    expect(shouldAutoResolve('capacity_breach', { current_occupancy: 260, capacity: 300 })).toBe(false);
    expect(shouldAutoResolve('revenue_drop', { today_revenue: 820, same_day_last_week_revenue: 1000 })).toBe(true);
  });
});
