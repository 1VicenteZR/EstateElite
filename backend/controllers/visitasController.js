const { Visita, Propiedad, PropiedadImagen, User } = require('../models');

const INCLUDE_VISITA = [
  { model: Propiedad, as: 'propiedad', attributes: ['id', 'titulo', 'direccion', 'ciudad'],
    include: [{ model: PropiedadImagen, as: 'imagenes', limit: 1, order: [['orden', 'ASC']] }] },
  { model: User, as: 'comprador', attributes: ['id', 'nombre', 'email', 'telefono', 'avatar'] },
  { model: User, as: 'agente',    attributes: ['id', 'nombre', 'email', 'telefono'] },
];

// POST /api/visitas — comprador solicita visita
const solicitar = async (req, res) => {
  try {
    const { propiedad_id, fecha, hora, notas } = req.body;
    if (!propiedad_id || !fecha || !hora) {
      return res.status(400).json({ mensaje: 'propiedad_id, fecha y hora son requeridos' });
    }

    const propiedad = await Propiedad.findByPk(propiedad_id);
    if (!propiedad || !propiedad.activo) {
      return res.status(404).json({ mensaje: 'Propiedad no encontrada' });
    }

    const visita = await Visita.create({
      propiedad_id,
      comprador_id: req.user.id,
      agente_id:    propiedad.agente_id,
      fecha,
      hora,
      notas: notas?.trim() || null,
    });

    const conDetalle = await Visita.findByPk(visita.id, { include: INCLUDE_VISITA });
    return res.status(201).json({ visita: conDetalle });
  } catch (err) {
    console.error('Error solicitando visita:', err);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

// GET /api/visitas — lista según rol
const listar = async (req, res) => {
  try {
    const esAgente    = req.user.rol === 'agente';
    const esComprador = req.user.rol === 'comprador';
    const where = esAgente
      ? { agente_id: req.user.id }
      : esComprador
        ? { comprador_id: req.user.id }
        : {};

    const visitas = await Visita.findAll({
      where,
      include: INCLUDE_VISITA,
      order: [['fecha', 'ASC'], ['hora', 'ASC']],
    });
    return res.json({ visitas });
  } catch (err) {
    console.error('Error listando visitas:', err);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

// PATCH /api/visitas/:id — agente confirma o cancela
const actualizar = async (req, res) => {
  try {
    const visita = await Visita.findByPk(req.params.id);
    if (!visita) return res.status(404).json({ mensaje: 'Visita no encontrada' });

    if (req.user.id !== visita.agente_id && req.user.rol !== 'admin') {
      return res.status(403).json({ mensaje: 'Sin permiso' });
    }

    const { estado } = req.body;
    if (!['confirmada', 'cancelada'].includes(estado)) {
      return res.status(400).json({ mensaje: 'Estado inválido' });
    }

    await visita.update({ estado });
    const actualizada = await Visita.findByPk(visita.id, { include: INCLUDE_VISITA });
    return res.json({ visita: actualizada });
  } catch (err) {
    console.error('Error actualizando visita:', err);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

module.exports = { solicitar, listar, actualizar };
