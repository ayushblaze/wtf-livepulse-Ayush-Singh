import request from 'supertest';
const apiBaseUrl = process.env.API_BASE_URL || 'http://localhost:3001';
const api = request(apiBaseUrl);
let gymId = null;

describe('API integration (Jest + Supertest)', () => {
  test('GET /api/gyms returns 10 gyms', async () => {
    const response = await api.get('/api/gyms');
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body.data)).toBe(true);
    expect(response.body.data.length).toBe(10);
    gymId = response.body.data[0]?.id;
    expect(gymId).toBeTruthy();
  });

  test('GET /api/gyms/:id/live returns required fields', async () => {
    const response = await api.get(`/api/gyms/${gymId}/live`);
    expect(response.status).toBe(200);
    expect(response.body.data).toHaveProperty('current_occupancy');
    expect(response.body.data).toHaveProperty('today_revenue');
    expect(Array.isArray(response.body.data.recent_events)).toBe(true);
  });

  test('GET /api/gyms/:id/analytics supports dateRange', async () => {
    const response = await api.get(`/api/gyms/${gymId}/analytics?dateRange=30d`);
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body.data.heatmap)).toBe(true);
    expect(response.body.data).toHaveProperty('revenue_by_plan');
  });

  test('GET /api/anomalies supports severity filter', async () => {
    const response = await api.get('/api/anomalies?severity=critical');
    expect(response.status).toBe(200);
    expect(response.body.data.every((row) => row.severity === 'critical')).toBe(true);
  });

  test('PATCH /api/anomalies/:id/dismiss returns 403 for critical anomaly', async () => {
    const anomalies = await api.get('/api/anomalies');
    const critical = anomalies.body.data.find((row) => row.severity === 'critical');
    expect(critical?.id).toBeTruthy();

    const response = await api
      .patch(`/api/anomalies/${critical.id}/dismiss`)
      .send({ dismissedBy: 'test' });

    expect(response.status).toBe(403);
  });

  test('invalid gym id returns 400 on live endpoint', async () => {
    const response = await api.get('/api/gyms/not-a-number/live');
    expect(response.status).toBe(400);
  });

  test('unknown gym id returns 404 on live endpoint', async () => {
    const response = await api.get('/api/gyms/11111111-1111-4111-8111-111111111111/live');
    expect(response.status).toBe(404);
  });

  test('invalid gym id returns 400 on analytics endpoint', async () => {
    const response = await api.get('/api/gyms/not-a-number/analytics');
    expect(response.status).toBe(400);
  });

  test('invalid anomaly id returns 400 on dismiss endpoint', async () => {
    const response = await api
      .patch('/api/anomalies/not-a-number/dismiss')
      .send({ dismissedBy: 'test' });

    expect(response.status).toBe(400);
  });

  test('missing anomaly returns 404 on dismiss endpoint', async () => {
    const response = await api
      .patch('/api/anomalies/11111111-1111-4111-8111-111111111111/dismiss')
      .send({ dismissedBy: 'test' });

    expect(response.status).toBe(404);
  });

  test('POST /api/simulator/start returns running status', async () => {
    const response = await api.post('/api/simulator/start').send({ speed: 5 });
    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe('running');
    expect(response.body.data.speed).toBe(5);
  });

  test('POST /api/simulator/stop returns paused status', async () => {
    const response = await api.post('/api/simulator/stop');
    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe('paused');
  });
});
