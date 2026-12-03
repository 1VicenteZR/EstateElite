const request = require('supertest');
const app = require('../app');
const { sequelize } = require('../models');

describe('GET /api/health', () => {
  afterEach(() => jest.restoreAllMocks());

  test('responde 200 y status ok cuando la base de datos está disponible', async () => {
    jest.spyOn(sequelize, 'authenticate').mockResolvedValue();
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.database).toBe('ok');
    expect(res.body.app).toBe('EstateElite API');
  });

  test('responde 503 y status degradado si la base de datos falla', async () => {
    jest.spyOn(sequelize, 'authenticate').mockRejectedValue(new Error('sin conexión'));
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(503);
    expect(res.body.status).toBe('degradado');
    expect(res.body.database).toBe('error');
  });
});

describe('Rutas inexistentes y CORS', () => {
  test('una ruta de API inexistente devuelve 404', async () => {
    const res = await request(app).get('/api/no-existe');
    expect(res.status).toBe(404);
    expect(res.body.mensaje).toBe('Ruta no encontrada');
  });

  test('un origen no permitido es rechazado', async () => {
    const res = await request(app).get('/api/no-existe').set('Origin', 'https://sitio-malicioso.com');
    expect(res.status).toBe(500);
  });

  test('el origen configurado en FRONTEND_URL es aceptado', async () => {
    const res = await request(app).get('/api/no-existe').set('Origin', 'http://localhost:5173');
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173');
  });
});
