import test from 'node:test';
import assert from 'node:assert/strict';
import { computeCapacityBreachRisk, computeRevenueDropRisk, computeZeroCheckinsRisk, shouldAutoResolve } from '../../src/services/anomalyRules.js';

test('detects zero check-ins for Velachery', () => {
  assert.equal(computeZeroCheckinsRisk({ status: 'active', is_within_operating_hours: true, recent_checkins_2h: 0 }), true);
  assert.equal(computeZeroCheckinsRisk({ status: 'active', is_within_operating_hours: false, recent_checkins_2h: 0 }), false);
  assert.equal(computeZeroCheckinsRisk({ status: 'inactive', is_within_operating_hours: true, recent_checkins_2h: 0 }), false);
});

test('detects capacity breach at 90 percent', () => {
  assert.equal(computeCapacityBreachRisk({ name: 'WTF Gyms — Bandra West', capacity: 300, current_occupancy: 270 }), true);
  assert.equal(computeCapacityBreachRisk({ name: 'WTF Gyms — Bandra West', capacity: 300, current_occupancy: 200 }), false);
});

test('detects revenue drop against daily average', () => {
  assert.equal(computeRevenueDropRisk({ today_revenue: 200, same_day_last_week_revenue: 600 }), true);
  assert.equal(computeRevenueDropRisk({ today_revenue: 600, same_day_last_week_revenue: 600 }), false);
});

test('does not flag revenue drop when last-week baseline is missing', () => {
  assert.equal(computeRevenueDropRisk({ today_revenue: 100, same_day_last_week_revenue: 0 }), false);
});

test('auto-resolves zero-checkins when fresh checkins exist', () => {
  assert.equal(shouldAutoResolve('zero_checkins', { recent_checkins_2h: 1 }), true);
  assert.equal(shouldAutoResolve('zero_checkins', { recent_checkins_2h: 0 }), false);
});

test('auto-resolves capacity breach only below 85 percent', () => {
  assert.equal(shouldAutoResolve('capacity_breach', { current_occupancy: 250, capacity: 300 }), true);
  assert.equal(shouldAutoResolve('capacity_breach', { current_occupancy: 260, capacity: 300 }), false);
});

test('auto-resolves revenue drop when recovery reaches 80 percent', () => {
  assert.equal(shouldAutoResolve('revenue_drop', { today_revenue: 820, same_day_last_week_revenue: 1000 }), true);
  assert.equal(shouldAutoResolve('revenue_drop', { today_revenue: 600, same_day_last_week_revenue: 1000 }), false);
});

test('capacity breach ignores gyms below threshold', () => {
  assert.equal(computeCapacityBreachRisk({ capacity: 300, current_occupancy: 269 }), false);
  assert.equal(computeCapacityBreachRisk({ capacity: 300, current_occupancy: 270 }), true);
});

test('zero checkins rejects inactive gyms', () => {
  assert.equal(computeZeroCheckinsRisk({ status: 'inactive', is_within_operating_hours: true, recent_checkins_2h: 0 }), false);
});

test('revenue drop is false when current revenue recovers', () => {
  assert.equal(computeRevenueDropRisk({ today_revenue: 900, same_day_last_week_revenue: 1000 }), false);
});
