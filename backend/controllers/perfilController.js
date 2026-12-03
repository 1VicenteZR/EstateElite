const bcrypt = require('bcryptjs');
const { User } = require('../models');

const ATTRS = ['id', 'nombre', 'email', 'telefono', 'avatar', 'bio', 'ubicacion', 'rol', 'activo', 'verificado', 'created_at'];

const obtenerPerfil = async (req, res) => {
  try {
    const usuario = await User.findByPk(req.user.id, { attributes: ATTRS });
    return res.json({ usuario });
  } catch (err) {
    console.error('Error obtenerPerfil:', err);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

const actualizarPerfil = async (req, res) => {
  try {
    const { nombre, telefono, bio, ubicacion } = req.body;
    const usuario = await User.findByPk(req.user.id);
    if (!usuario) return res.status(404).json({ mensaje: 'Usuario no encontrado' });

    await usuario.update(
      {
        nombre:    nombre?.trim()    || usuario.nombre,
        telefono:  telefono?.trim()  || null,
        bio:       bio?.trim()       || null,
        ubicacion: ubicacion?.trim() || null,
      },
      { hooks: false }
    );

    const actualizado = await User.findByPk(req.user.id, { attributes: ATTRS });
    return res.json({ usuario: actualizado });
  } catch (err) {
    console.error('Error actualizarPerfil:', err);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

const cambiarPassword = async (req, res) => {
  try {
    const { passwordActual, passwordNuevo } = req.body;
    if (!passwordActual || !passwordNuevo) {
      return res.status(400).json({ mensaje: 'Ambas contraseñas son requeridas' });
    }
    if (passwordNuevo.length < 6) {
      return res.status(400).json({ mensaje: 'La nueva contraseña debe tener al menos 6 caracteres' });
    }

    const usuario = await User.findByPk(req.user.id);
    const valida = await bcrypt.compare(passwordActual, usuario.password);
    if (!valida) return res.status(400).json({ mensaje: 'La contraseña actual es incorrecta' });

    const hash = await bcrypt.hash(passwordNuevo, 10);
    await usuario.update({ password: hash }, { hooks: false });
    return res.json({ mensaje: 'Contraseña actualizada correctamente' });
  } catch (err) {
    console.error('Error cambiarPassword:', err);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

const subirAvatar = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ mensaje: 'No se recibió ninguna imagen' });
    const usuario = await User.findByPk(req.user.id);
    await usuario.update({ avatar: req.file.filename }, { hooks: false });
    return res.json({ avatar: req.file.filename });
  } catch (err) {
    console.error('Error subirAvatar:', err);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

module.exports = { obtenerPerfil, actualizarPerfil, cambiarPassword, subirAvatar };
