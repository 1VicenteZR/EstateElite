const { Conversacion, Mensaje, Propiedad, PropiedadImagen, User } = require('../models');

// GET /api/conversaciones — lista conversaciones del usuario autenticado (agente o comprador)
const listar = async (req, res) => {
  try {
    const esComprador = req.user.rol === 'comprador';
    const where = esComprador
      ? { comprador_id: req.user.id }
      : { agente_id: req.user.id };

    const conversaciones = await Conversacion.findAll({
      where,
      include: [
        {
          model: Propiedad,
          as: 'propiedad',
          attributes: ['id', 'titulo', 'precio', 'operacion'],
          include: [{ model: PropiedadImagen, as: 'imagenes', limit: 1, order: [['orden', 'ASC']] }],
        },
        { model: User, as: 'comprador', attributes: ['id', 'nombre', 'email', 'avatar'] },
        { model: User, as: 'agente',    attributes: ['id', 'nombre', 'email', 'avatar'] },
      ],
      order: [['updated_at', 'DESC']],
    });
    return res.json({ conversaciones });
  } catch (err) {
    console.error('Error listando conversaciones:', err);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

// GET /api/conversaciones/no-leidos — total de mensajes no leídos del usuario
const noLeidos = async (req, res) => {
  try {
    const esComprador = req.user.rol === 'comprador';
    const campo = esComprador ? 'no_leidos_comprador' : 'no_leidos_agente';
    const where  = esComprador ? { comprador_id: req.user.id } : { agente_id: req.user.id };

    const total = await Conversacion.sum(campo, { where }) || 0;
    return res.json({ total });
  } catch (err) {
    console.error('Error contando no leídos:', err);
    return res.status(500).json({ mensaje: 'Error interno' });
  }
};

// GET /api/conversaciones/:id/mensajes
const obtenerMensajes = async (req, res) => {
  try {
    const conv = await Conversacion.findByPk(req.params.id, {
      include: [
        {
          model: Propiedad,
          as: 'propiedad',
          attributes: ['id', 'titulo', 'precio', 'operacion'],
          include: [{ model: PropiedadImagen, as: 'imagenes', limit: 1, order: [['orden', 'ASC']] }],
        },
        { model: User, as: 'comprador', attributes: ['id', 'nombre', 'email', 'avatar'] },
        { model: User, as: 'agente',    attributes: ['id', 'nombre', 'email', 'avatar'] },
      ],
    });

    if (!conv) return res.status(404).json({ mensaje: 'Conversación no encontrada' });

    const esParticipante = req.user.id === conv.agente_id || req.user.id === conv.comprador_id;
    if (!esParticipante) return res.status(403).json({ mensaje: 'Sin acceso' });

    // Resetear no leídos para quien abre la conversación
    if (req.user.id === conv.agente_id    && conv.no_leidos_agente > 0)    await conv.update({ no_leidos_agente: 0 });
    if (req.user.id === conv.comprador_id && conv.no_leidos_comprador > 0) await conv.update({ no_leidos_comprador: 0 });

    const mensajes = await Mensaje.findAll({
      where: { conversacion_id: req.params.id },
      include: [{ model: User, as: 'remitente', attributes: ['id', 'nombre', 'avatar'] }],
      order: [['created_at', 'ASC']],
    });

    return res.json({ conversacion: conv, mensajes });
  } catch (err) {
    console.error('Error obteniendo mensajes:', err);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

// POST /api/conversaciones — comprador inicia conversación
const iniciar = async (req, res) => {
  try {
    const { propiedad_id, contenido } = req.body;
    if (!propiedad_id || !contenido?.trim()) {
      return res.status(400).json({ mensaje: 'propiedad_id y contenido son obligatorios' });
    }

    const propiedad = await Propiedad.findByPk(propiedad_id);
    if (!propiedad || !propiedad.activo) {
      return res.status(404).json({ mensaje: 'Propiedad no encontrada' });
    }

    const [conv, creada] = await Conversacion.findOrCreate({
      where: { propiedad_id, comprador_id: req.user.id },
      defaults: {
        agente_id: propiedad.agente_id,
        ultimo_mensaje: contenido.trim(),
        no_leidos_agente: 1,
        no_leidos_comprador: 0,
      },
    });

    if (!creada) {
      await conv.update({ ultimo_mensaje: contenido.trim(), no_leidos_agente: conv.no_leidos_agente + 1 });
    }

    await Mensaje.create({ conversacion_id: conv.id, remitente_id: req.user.id, contenido: contenido.trim() });
    return res.status(201).json({ conversacion_id: conv.id });
  } catch (err) {
    console.error('Error iniciando conversación:', err);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

// POST /api/conversaciones/:id/mensajes — enviar mensaje en conversación existente
const enviar = async (req, res) => {
  try {
    const { contenido } = req.body;
    if (!contenido?.trim()) return res.status(400).json({ mensaje: 'El mensaje no puede estar vacío' });

    const conv = await Conversacion.findByPk(req.params.id);
    if (!conv) return res.status(404).json({ mensaje: 'Conversación no encontrada' });

    const esParticipante = req.user.id === conv.agente_id || req.user.id === conv.comprador_id;
    if (!esParticipante) return res.status(403).json({ mensaje: 'Sin acceso' });

    const esAgente = req.user.id === conv.agente_id;
    await conv.update({
      ultimo_mensaje: contenido.trim(),
      // Quien recibe el mensaje acumula no leídos
      no_leidos_agente:    esAgente ? conv.no_leidos_agente    : conv.no_leidos_agente + 1,
      no_leidos_comprador: esAgente ? conv.no_leidos_comprador + 1 : conv.no_leidos_comprador,
    });

    const msg = await Mensaje.create({
      conversacion_id: conv.id,
      remitente_id: req.user.id,
      contenido: contenido.trim(),
    });

    const msgConRemitente = await Mensaje.findByPk(msg.id, {
      include: [{ model: User, as: 'remitente', attributes: ['id', 'nombre', 'avatar'] }],
    });

    return res.status(201).json({ mensaje: msgConRemitente });
  } catch (err) {
    console.error('Error enviando mensaje:', err);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

module.exports = { listar, noLeidos, obtenerMensajes, iniciar, enviar };
