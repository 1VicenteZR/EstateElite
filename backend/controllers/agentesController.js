const { User, Propiedad, PropiedadImagen } = require('../models');
const { listar: listarResenas, crear: crearResena } = require('./resenasController');

const perfilPublico = async (req, res) => {
  try {
    const agente = await User.findOne({
      where: { id: req.params.id, rol: 'agente' },
      attributes: ['id', 'nombre', 'email', 'telefono', 'avatar', 'bio', 'ubicacion', 'rol', 'activo', 'verificado', 'created_at'],
    });
    if (!agente) return res.status(404).json({ mensaje: 'Agente no encontrado' });

    const propiedades = await Propiedad.findAll({
      where: { agente_id: agente.id, activo: true },
      include: [{ model: PropiedadImagen, as: 'imagenes', limit: 1, order: [['orden', 'ASC']] }],
      order: [['created_at', 'DESC']],
    });

    return res.json({ agente, propiedades });
  } catch (err) {
    console.error('Error perfilPublico:', err);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

module.exports = { perfilPublico, listarResenas, crearResena };
