const jwt = require('jsonwebtoken');
const { User } = require('../models');

const generarToken = (user) => {
  return jwt.sign(
    { id: user.id, rol: user.rol, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// POST /api/auth/register
const register = async (req, res) => {
  try {
    const { nombre, email, password, telefono, rol } = req.body;

    if (!nombre || !email || !password) {
      return res.status(400).json({ mensaje: 'Nombre, email y password son requeridos' });
    }

    const existe = await User.findOne({ where: { email } });
    if (existe) {
      return res.status(409).json({ mensaje: 'El email ya está registrado' });
    }

    // El registro público siempre crea compradores; los agentes/admins los crea un admin
    const rolAsignado = 'comprador';

    const user = await User.create({ nombre, email, password, telefono, rol: rolAsignado });
    const token = generarToken(user);

    return res.status(201).json({
      mensaje: 'Usuario registrado exitosamente',
      token,
      usuario: user,
    });
  } catch (error) {
    console.error('Error en register:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ mensaje: 'Email y password requeridos' });
    }

    const user = await User.findOne({ where: { email } });
    if (!user || !user.activo) {
      return res.status(401).json({ mensaje: 'Credenciales inválidas' });
    }

    const passwordValido = await user.verificarPassword(password);
    if (!passwordValido) {
      return res.status(401).json({ mensaje: 'Credenciales inválidas' });
    }

    const token = generarToken(user);

    return res.status(200).json({
      mensaje: 'Sesión iniciada',
      token,
      usuario: user,
    });
  } catch (error) {
    console.error('Error en login:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

// GET /api/auth/me  (requiere token)
const me = async (req, res) => {
  try {
    return res.status(200).json({ usuario: req.user });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

// POST /api/auth/logout  (cliente elimina token; aquí confirmamos)
const logout = async (req, res) => {
  return res.status(200).json({ mensaje: 'Sesión cerrada correctamente' });
};

module.exports = { register, login, me, logout };
