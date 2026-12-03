const { Favorito, Propiedad, PropiedadImagen, User } = require('../models');

// POST /api/favoritos/:propiedadId — toggle
const toggle = async (req, res) => {
  try {
    const { propiedadId } = req.params;
    const usuario_id = req.user.id;

    const propiedad = await Propiedad.findByPk(propiedadId);
    if (!propiedad || !propiedad.activo) {
      return res.status(404).json({ mensaje: 'Propiedad no encontrada' });
    }

    const existente = await Favorito.findOne({ where: { usuario_id, propiedad_id: propiedadId } });

    if (existente) {
      await existente.destroy();
      return res.json({ favorito: false });
    }

    await Favorito.create({ usuario_id, propiedad_id: propiedadId });
    return res.json({ favorito: true });
  } catch (error) {
    console.error('Error en toggle favorito:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

// GET /api/favoritos — lista favoritos del usuario autenticado
const listar = async (req, res) => {
  try {
    const favoritos = await Favorito.findAll({
      where: { usuario_id: req.user.id },
      include: [
        {
          model: Propiedad,
          as: 'propiedad',
          where: { activo: true },
          include: [
            { model: PropiedadImagen, as: 'imagenes', limit: 1, order: [['orden', 'ASC']] },
            { model: User, as: 'agente', attributes: ['id', 'nombre', 'email', 'telefono', 'avatar'] },
          ],
        },
      ],
      order: [['created_at', 'DESC']],
    });

    const propiedades = favoritos.map((f) => f.propiedad);
    return res.json({ propiedades, total: propiedades.length });
  } catch (error) {
    console.error('Error listando favoritos:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

// GET /api/favoritos/ids — solo los IDs favoriteados (para marcar corazones en listado)
const listarIds = async (req, res) => {
  try {
    const favoritos = await Favorito.findAll({
      where: { usuario_id: req.user.id },
      attributes: ['propiedad_id'],
    });
    return res.json({ ids: favoritos.map((f) => f.propiedad_id) });
  } catch (error) {
    console.error('Error listando ids favoritos:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

module.exports = { toggle, listar, listarIds };
