const jwt = require('jsonwebtoken');
const { verifyToken, verifyRole } = require('../middleware/auth');
const { User } = require('../models');

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe('verifyToken', () => {
  afterEach(() => jest.restoreAllMocks());

  test('rechaza peticiones sin token', async () => {
    const res = mockRes();
    const next = jest.fn();
    await verifyToken({ headers: {} }, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ mensaje: 'Token requerido' });
    expect(next).not.toHaveBeenCalled();
  });

  test('rechaza un token con firma inválida', async () => {
    const token = jwt.sign({ id: 'u1' }, 'otro-secreto');
    const res = mockRes();
    const next = jest.fn();
    await verifyToken({ headers: { authorization: `Bearer ${token}` } }, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ mensaje: 'Token inválido' });
  });

  test('rechaza un token expirado', async () => {
    const token = jwt.sign({ id: 'u1' }, process.env.JWT_SECRET, { expiresIn: -10 });
    const res = mockRes();
    await verifyToken({ headers: { authorization: `Bearer ${token}` } }, res, jest.fn());
    expect(res.json).toHaveBeenCalledWith({ mensaje: 'Token expirado' });
  });

  test('rechaza un usuario inactivo', async () => {
    jest.spyOn(User, 'findByPk').mockResolvedValue({ id: 'u1', activo: false });
    const token = jwt.sign({ id: 'u1' }, process.env.JWT_SECRET);
    const res = mockRes();
    const next = jest.fn();
    await verifyToken({ headers: { authorization: `Bearer ${token}` } }, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test('acepta un token válido y adjunta el usuario a la petición', async () => {
    const usuario = { id: 'u1', activo: true, rol: 'agente' };
    jest.spyOn(User, 'findByPk').mockResolvedValue(usuario);
    const token = jwt.sign({ id: 'u1' }, process.env.JWT_SECRET);
    const req = { headers: { authorization: `Bearer ${token}` } };
    const next = jest.fn();
    await verifyToken(req, mockRes(), next);
    expect(next).toHaveBeenCalled();
    expect(req.user).toBe(usuario);
  });
});

describe('verifyRole', () => {
  test('permite el acceso con un rol autorizado', () => {
    const next = jest.fn();
    verifyRole('admin', 'agente')({ user: { rol: 'agente' } }, mockRes(), next);
    expect(next).toHaveBeenCalled();
  });

  test('niega el acceso con un rol no autorizado', () => {
    const res = mockRes();
    const next = jest.fn();
    verifyRole('admin')({ user: { rol: 'comprador' } }, res, next);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  test('responde 401 si no hay usuario autenticado', () => {
    const res = mockRes();
    verifyRole('admin')({}, res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(401);
  });
});
