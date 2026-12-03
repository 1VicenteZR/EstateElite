const { Op } = require('sequelize');
const { Propiedad, PropiedadImagen, Favorito, Conversacion, User, Mensaje } = require('../models');

// ─── AGENTE ─────────────────────────────────────────────────────────────────

const stats = async (req, res) => {
  try {
    const agente_id = req.user.id;

    const [totalPropiedades, propiedadesIds, totalConversaciones, noLeidos] = await Promise.all([
      Propiedad.count({ where: { agente_id, activo: true } }),
      Propiedad.findAll({ where: { agente_id }, attributes: ['id'] }),
      Conversacion.count({ where: { agente_id } }),
      Conversacion.sum('no_leidos_agente', { where: { agente_id } }),
    ]);

    const ids = propiedadesIds.map((p) => p.id);
    const totalFavoritos = ids.length
      ? await Favorito.count({ where: { propiedad_id: { [Op.in]: ids } } })
      : 0;

    const ultimasConversaciones = await Conversacion.findAll({
      where: { agente_id },
      include: [{ model: User, as: 'comprador', attributes: ['id', 'nombre', 'avatar'] }],
      order: [['created_at', 'DESC']],
      limit: 3,
    });
    const nuevosLeads = ultimasConversaciones.map((c) => c.comprador);

    return res.json({ totalPropiedades, totalFavoritos, totalConversaciones, noLeidos: noLeidos || 0, nuevosLeads });
  } catch (error) {
    console.error('Error en dashboard stats:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

const propiedades = async (req, res) => {
  try {
    const agente_id = req.user.id;

    const lista = await Propiedad.findAll({
      where: { agente_id },
      include: [{ model: PropiedadImagen, as: 'imagenes', limit: 1, order: [['orden', 'ASC']] }],
    });

    const resultado = await Promise.all(
      lista.map(async (p) => {
        const [totalFavoritos, totalConversaciones] = await Promise.all([
          Favorito.count({ where: { propiedad_id: p.id } }),
          Conversacion.count({ where: { propiedad_id: p.id } }),
        ]);
        return { ...p.toJSON(), totalFavoritos, totalConversaciones };
      })
    );

    // Ordenar por más favoritos (más populares primero)
    resultado.sort((a, b) => b.totalFavoritos - a.totalFavoritos);

    return res.json({ propiedades: resultado.slice(0, 5) });
  } catch (error) {
    console.error('Error en dashboard propiedades:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

const actividad = async (req, res) => {
  try {
    const agente_id = req.user.id;

    const conversaciones = await Conversacion.findAll({
      where: { agente_id },
      include: [
        { model: User, as: 'comprador', attributes: ['id', 'nombre', 'avatar'] },
        { model: Propiedad, as: 'propiedad', attributes: ['id', 'titulo'] },
      ],
      order: [['updated_at', 'DESC']],
      limit: 5,
    });

    return res.json({ actividad: conversaciones });
  } catch (error) {
    console.error('Error en dashboard actividad:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

// ─── COMPRADOR ───────────────────────────────────────────────────────────────

const compradorStats = async (req, res) => {
  try {
    const usuario_id = req.user.id;

    const [totalFavoritos, totalConversaciones, noLeidos] = await Promise.all([
      Favorito.count({ where: { usuario_id } }),
      Conversacion.count({ where: { comprador_id: usuario_id } }),
      Conversacion.sum('no_leidos_comprador', { where: { comprador_id: usuario_id } }),
    ]);

    const ultimosFavoritos = await Favorito.findAll({
      where: { usuario_id },
      include: [{
        model: Propiedad,
        as: 'propiedad',
        include: [{ model: PropiedadImagen, as: 'imagenes', limit: 1, order: [['orden', 'ASC']] }],
        where: { activo: true },
        required: true,
      }],
      order: [['created_at', 'DESC']],
      limit: 3,
    });

    const ultimasConversaciones = await Conversacion.findAll({
      where: { comprador_id: usuario_id },
      include: [
        { model: Propiedad, as: 'propiedad', attributes: ['id', 'titulo'] },
        { model: User, as: 'agente', attributes: ['id', 'nombre', 'avatar'] },
      ],
      order: [['updated_at', 'DESC']],
      limit: 3,
    });

    return res.json({
      totalFavoritos,
      totalConversaciones,
      noLeidos: noLeidos || 0,
      ultimosFavoritos: ultimosFavoritos.map((f) => f.propiedad),
      ultimasConversaciones,
    });
  } catch (error) {
    console.error('Error en dashboard comprador:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

// ─── ADMIN ───────────────────────────────────────────────────────────────────

const adminStats = async (req, res) => {
  try {
    const [totalUsuarios, totalAgentes, totalCompradores, totalPropiedades, totalConversaciones, totalMensajes] = await Promise.all([
      User.count({ where: { activo: true } }),
      User.count({ where: { rol: 'agente', activo: true } }),
      User.count({ where: { rol: 'comprador', activo: true } }),
      Propiedad.count({ where: { activo: true } }),
      Conversacion.count(),
      Mensaje.count(),
    ]);

    const ultimosUsuarios = await User.findAll({
      attributes: ['id', 'nombre', 'email', 'rol', 'created_at'],
      order: [['created_at', 'DESC']],
      limit: 5,
    });

    const ultimasPropiedades = await Propiedad.findAll({
      include: [
        { model: PropiedadImagen, as: 'imagenes', limit: 1, order: [['orden', 'ASC']] },
        { model: User, as: 'agente', attributes: ['id', 'nombre'] },
      ],
      order: [['created_at', 'DESC']],
      limit: 3,
    });

    return res.json({
      totalUsuarios,
      totalAgentes,
      totalCompradores,
      totalPropiedades,
      totalConversaciones,
      totalMensajes,
      ultimosUsuarios,
      ultimasPropiedades,
    });
  } catch (error) {
    console.error('Error en dashboard admin:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

module.exports = { stats, propiedades, actividad, compradorStats, adminStats };
