import test from 'node:test';
import assert from 'node:assert/strict';

const apiBaseUrl = process.env.API_BASE_URL || 'http://localhost:3001';

test('api returns gyms summary and active anomalies', async () => {
  const [gymsResponse, anomaliesResponse] = await Promise.all([
    fetch(`${apiBaseUrl}/api/gyms`),
    fetch(`${apiBaseUrl}/api/anomalies`)
  ]);

  const gyms = await gymsResponse.json();
  const anomalies = await anomaliesResponse.json();

  assert.equal(gyms.data.length, 10);
  assert.ok(anomalies.data.length >= 1);
});

test('api returns live gym and analytics payloads', async () => {
  const gymsListResponse = await fetch(`${apiBaseUrl}/api/gyms`);
  const gymsList = await gymsListResponse.json();
  const gymId = gymsList.data[0]?.id;

  assert.ok(gymId, 'Expected at least one gym id');

  const [liveResponse, analyticsResponse] = await Promise.all([
    fetch(`${apiBaseUrl}/api/gyms/${gymId}/live`),
    fetch(`${apiBaseUrl}/api/gyms/${gymId}/analytics?dateRange=30d`)
  ]);

  const live = await liveResponse.json();
  const analytics = await analyticsResponse.json();

  assert.ok(Number(live.data.current_occupancy) >= 0);
  assert.ok(Array.isArray(live.data.recent_events));
  assert.ok(Number(analytics.data.checkins_30d) >= 0);
  assert.ok(Array.isArray(analytics.data.heatmap));
  assert.ok(typeof analytics.data.revenue_by_plan === 'object');
});

test('critical anomalies cannot be dismissed', async () => {
  const anomaliesResponse = await fetch(`${apiBaseUrl}/api/anomalies`);
  const anomalies = await anomaliesResponse.json();
  const critical = anomalies.data.find((row) => row.severity === 'critical');

  assert.ok(critical?.id, 'Expected at least one critical anomaly in seed data');

  const response = await fetch(`${apiBaseUrl}/api/anomalies/${critical.id}/dismiss`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ dismissedBy: 'test' })
  });

  assert.equal(response.status, 403);
});

test('gyms response includes status field', async () => {
  const response = await fetch(`${apiBaseUrl}/api/gyms`);
  const payload = await response.json();
  assert.equal(response.status, 200);
  assert.ok(payload.data.every((gym) => typeof gym.status === 'string'));
});

test('invalid gym id returns 400 for live endpoint', async () => {
  const response = await fetch(`${apiBaseUrl}/api/gyms/not-a-number/live`);
  assert.equal(response.status, 400);
});

test('unknown gym id returns 404 for live endpoint', async () => {
  const response = await fetch(`${apiBaseUrl}/api/gyms/11111111-1111-4111-8111-111111111111/live`);
  assert.equal(response.status, 404);
});

test('invalid gym id returns 400 for analytics endpoint', async () => {
  const response = await fetch(`${apiBaseUrl}/api/gyms/not-a-number/analytics`);
  assert.equal(response.status, 400);
});

test('anomaly endpoint supports severity filtering', async () => {
  const response = await fetch(`${apiBaseUrl}/api/anomalies?severity=critical`);
  const payload = await response.json();
  assert.equal(response.status, 200);
  assert.ok(payload.data.every((row) => row.severity === 'critical'));
});

test('invalid anomaly id returns 400 on dismiss', async () => {
  const response = await fetch(`${apiBaseUrl}/api/anomalies/not-a-number/dismiss`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ dismissedBy: 'test' })
  });
  assert.equal(response.status, 400);
});

test('missing anomaly returns 404 on dismiss', async () => {
  const response = await fetch(`${apiBaseUrl}/api/anomalies/11111111-1111-4111-8111-111111111111/dismiss`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ dismissedBy: 'test' })
  });
  assert.equal(response.status, 404);
});

test('simulator start accepts speed and returns running status', async () => {
  const response = await fetch(`${apiBaseUrl}/api/simulator/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ speed: 5 })
  });
  const payload = await response.json();
  assert.equal(response.status, 200);
  assert.equal(payload.data.status, 'running');
  assert.equal(payload.data.speed, 5);
});

test('simulator stop returns paused status', async () => {
  const response = await fetch(`${apiBaseUrl}/api/simulator/stop`, { method: 'POST' });
  const payload = await response.json();
  assert.equal(response.status, 200);
  assert.equal(payload.data.status, 'paused');
});
