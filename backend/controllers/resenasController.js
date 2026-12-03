const { Resena, Conversacion, User } = require('../models');

// GET /api/agentes/:id/resenas
const listar = async (req, res) => {
  try {
    const resenas = await Resena.findAll({
      where: { agente_id: req.params.id },
      include: [{ model: User, as: 'comprador', attributes: ['id', 'nombre', 'avatar'] }],
      order: [['created_at', 'DESC']],
    });

    const promedio = resenas.length
      ? resenas.reduce((acc, r) => acc + r.calificacion, 0) / resenas.length
      : 0;

    return res.json({ resenas, promedio: Number(promedio.toFixed(1)), total: resenas.length });
  } catch (err) {
    console.error('Error listando reseñas:', err);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

// POST /api/agentes/:id/resenas  — solo compradores que tuvieron conversación con el agente
const crear = async (req, res) => {
  try {
    const agente_id    = req.params.id;
    const comprador_id = req.user.id;
    const { calificacion, comentario } = req.body;

    if (!calificacion || calificacion < 1 || calificacion > 5) {
      return res.status(400).json({ mensaje: 'Calificación debe ser entre 1 y 5' });
    }

    // Verificar que el comprador tuvo al menos una conversación con este agente
    const tuvoConversacion = await Conversacion.findOne({ where: { agente_id, comprador_id } });
    if (!tuvoConversacion) {
      return res.status(403).json({ mensaje: 'Solo puedes reseñar agentes con los que hayas conversado' });
    }

    const [resena, creada] = await Resena.findOrCreate({
      where: { agente_id, comprador_id },
      defaults: { calificacion, comentario: comentario?.trim() || null },
    });

    if (!creada) {
      await resena.update({ calificacion, comentario: comentario?.trim() || null });
    }

    const conComprador = await Resena.findByPk(resena.id, {
      include: [{ model: User, as: 'comprador', attributes: ['id', 'nombre', 'avatar'] }],
    });

    return res.status(creada ? 201 : 200).json({ resena: conComprador });
  } catch (err) {
    console.error('Error creando reseña:', err);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

module.exports = { listar, crear };
