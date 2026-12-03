const { Op } = require('sequelize');
const bcrypt = require('bcryptjs');
const { User, Propiedad, PropiedadImagen, Favorito, Conversacion } = require('../models');

// ─── USUARIOS ───────────────────────────────────────────────────────────────

const listarUsuarios = async (req, res) => {
  try {
    const { page = 1, limit = 12, search = '', rol, activo } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const where = {};
    if (search.trim()) {
      where[Op.or] = [
        { nombre: { [Op.like]: `%${search}%` } },
        { email:  { [Op.like]: `%${search}%` } },
      ];
    }
    if (rol)    where.rol    = rol;
    if (activo !== undefined && activo !== '') where.activo = activo === 'true';

    const { count, rows } = await User.findAndCountAll({
      where,
      attributes: ['id', 'nombre', 'email', 'rol', 'telefono', 'activo', 'verificado', 'created_at'],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset,
    });

    return res.json({ usuarios: rows, total: count, pagina: parseInt(page), totalPaginas: Math.ceil(count / parseInt(limit)) });
  } catch (err) {
    console.error('Error listarUsuarios:', err);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

const crearUsuario = async (req, res) => {
  try {
    const { nombre, email, password, rol = 'comprador', telefono } = req.body;
    if (!nombre || !email || !password) return res.status(400).json({ mensaje: 'Nombre, correo y contraseña son obligatorios' });

    const existe = await User.findOne({ where: { email } });
    if (existe) return res.status(400).json({ mensaje: 'El correo ya está registrado' });

    const hash = await bcrypt.hash(password, 10);
    const usuario = await User.create({ nombre, email, password: hash, rol, telefono: telefono || null }, { hooks: false });
    return res.status(201).json({ usuario });
  } catch (err) {
    console.error('Error crearUsuario:', err);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

const actualizarUsuario = async (req, res) => {
  try {
    const { nombre, email, password, rol, telefono, activo, verificado } = req.body;
    const usuario = await User.findByPk(req.params.id);
    if (!usuario) return res.status(404).json({ mensaje: 'Usuario no encontrado' });

    if (usuario.id === req.user.id && rol && rol !== 'admin') {
      return res.status(400).json({ mensaje: 'No puedes quitarte el rol de administrador' });
    }

    const datos = {};
    if (nombre  !== undefined) datos.nombre  = nombre;
    if (email   !== undefined) datos.email   = email;
    if (rol     !== undefined) datos.rol     = rol;
    if (telefono !== undefined) datos.telefono = telefono || null;
    if (activo     !== undefined) datos.activo     = activo;
    if (verificado !== undefined) datos.verificado = verificado;

    if (password && password.trim()) {
      datos.password = await bcrypt.hash(password, 10);
    }

    await usuario.update(datos, { hooks: false });
    const actualizado = await User.findByPk(req.params.id, {
      attributes: ['id', 'nombre', 'email', 'rol', 'telefono', 'activo', 'verificado', 'created_at'],
    });
    return res.json({ usuario: actualizado });
  } catch (err) {
    console.error('Error actualizarUsuario:', err);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

const eliminarUsuario = async (req, res) => {
  try {
    const usuario = await User.findByPk(req.params.id);
    if (!usuario) return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    if (usuario.id === req.user.id) return res.status(400).json({ mensaje: 'No puedes eliminar tu propia cuenta' });

    await usuario.update({ activo: false }, { hooks: false });
    return res.json({ mensaje: 'Usuario desactivado correctamente' });
  } catch (err) {
    console.error('Error eliminarUsuario:', err);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

// ─── PROPIEDADES ─────────────────────────────────────────────────────────────

const listarTodasPropiedades = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', tipo, operacion, activo } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const where = {};
    if (search.trim()) {
      where[Op.or] = [
        { titulo:  { [Op.like]: `%${search}%` } },
        { ciudad:  { [Op.like]: `%${search}%` } },
        { colonia: { [Op.like]: `%${search}%` } },
      ];
    }
    if (tipo)      where.tipo      = tipo;
    if (operacion) where.operacion = operacion;
    if (activo !== undefined && activo !== '') where.activo = activo === 'true';

    const { count, rows } = await Propiedad.findAndCountAll({
      where,
      include: [
        { model: PropiedadImagen, as: 'imagenes', limit: 1, order: [['orden', 'ASC']] },
        { model: User, as: 'agente', attributes: ['id', 'nombre', 'email'] },
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset,
      subQuery: false,
    });

    return res.json({ propiedades: rows, total: count, pagina: parseInt(page), totalPaginas: Math.ceil(count / parseInt(limit)) });
  } catch (err) {
    console.error('Error listarTodasPropiedades:', err);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

const togglePropiedad = async (req, res) => {
  try {
    const propiedad = await Propiedad.findByPk(req.params.id);
    if (!propiedad) return res.status(404).json({ mensaje: 'Propiedad no encontrada' });

    await propiedad.update({ activo: !propiedad.activo });
    return res.json({ activo: propiedad.activo, mensaje: propiedad.activo ? 'Propiedad activada' : 'Propiedad desactivada' });
  } catch (err) {
    console.error('Error togglePropiedad:', err);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

const eliminarPropiedad = async (req, res) => {
  try {
    const propiedad = await Propiedad.findByPk(req.params.id);
    if (!propiedad) return res.status(404).json({ mensaje: 'Propiedad no encontrada' });

    await propiedad.update({ activo: false });
    return res.json({ mensaje: 'Propiedad eliminada correctamente' });
  } catch (err) {
    console.error('Error eliminarPropiedad:', err);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

module.exports = { listarUsuarios, crearUsuario, actualizarUsuario, eliminarUsuario, listarTodasPropiedades, togglePropiedad, eliminarPropiedad };
