const request = require('supertest');
const app = require('../app');

describe('GET /metrics', () => {
  afterEach(() => { delete process.env.METRICS_TOKEN; });

  test('expone métricas en formato Prometheus', async () => {
    await request(app).get('/api/no-existe');
    const res = await request(app).get('/metrics');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/plain/);
    expect(res.text).toContain('http_requests_total');
    expect(res.text).toContain('http_request_duration_seconds');
    expect(res.text).toContain('process_cpu_user_seconds_total');
  });

  test('exige token cuando METRICS_TOKEN está definido', async () => {
    process.env.METRICS_TOKEN = 'abc123';
    const sinToken = await request(app).get('/metrics');
    expect(sinToken.status).toBe(401);
    const conToken = await request(app).get('/metrics').set('Authorization', 'Bearer abc123');
    expect(conToken.status).toBe(200);
  });
});
