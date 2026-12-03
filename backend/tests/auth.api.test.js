const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../app');
const { User } = require('../models');

describe('POST /api/auth/login', () => {
  afterEach(() => jest.restoreAllMocks());

  test('exige email y password', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'a@b.com' });
    expect(res.status).toBe(400);
  });

  test('rechaza credenciales de un usuario inexistente', async () => {
    jest.spyOn(User, 'findOne').mockResolvedValue(null);
    const res = await request(app).post('/api/auth/login').send({ email: 'x@y.com', password: '123' });
    expect(res.status).toBe(401);
    expect(res.body.mensaje).toBe('Credenciales inválidas');
  });

  test('rechaza una contraseña incorrecta', async () => {
    jest.spyOn(User, 'findOne').mockResolvedValue({
      activo: true,
      verificarPassword: jest.fn().mockResolvedValue(false),
    });
    const res = await request(app).post('/api/auth/login').send({ email: 'x@y.com', password: 'mala' });
    expect(res.status).toBe(401);
  });

  test('devuelve un JWT válido con credenciales correctas', async () => {
    jest.spyOn(User, 'findOne').mockResolvedValue({
      id: 'u1', rol: 'comprador', email: 'carlos@test.com', activo: true,
      verificarPassword: jest.fn().mockResolvedValue(true),
    });
    const res = await request(app).post('/api/auth/login').send({ email: 'carlos@test.com', password: 'ok' });
    expect(res.status).toBe(200);
    const payload = jwt.verify(res.body.token, process.env.JWT_SECRET);
    expect(payload).toMatchObject({ id: 'u1', rol: 'comprador' });
  });
});

describe('POST /api/auth/register', () => {
  afterEach(() => jest.restoreAllMocks());

  test('exige nombre, email y password', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: 'a@b.com' });
    expect(res.status).toBe(400);
  });

  test('rechaza un email ya registrado', async () => {
    jest.spyOn(User, 'findOne').mockResolvedValue({ id: 'existente' });
    const res = await request(app).post('/api/auth/register')
      .send({ nombre: 'Ana', email: 'ana@test.com', password: 'Test1234!' });
    expect(res.status).toBe(409);
  });

  test('siempre crea compradores aunque se envíe otro rol', async () => {
    jest.spyOn(User, 'findOne').mockResolvedValue(null);
    const create = jest.spyOn(User, 'create').mockImplementation(async (datos) => ({ id: 'n1', ...datos }));
    const res = await request(app).post('/api/auth/register')
      .send({ nombre: 'Ana', email: 'ana@test.com', password: 'Test1234!', rol: 'admin' });
    expect(res.status).toBe(201);
    expect(create).toHaveBeenCalledWith(expect.objectContaining({ rol: 'comprador' }));
    expect(res.body.token).toBeDefined();
  });
});

describe('GET /api/auth/me', () => {
  test('requiere autenticación', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});
