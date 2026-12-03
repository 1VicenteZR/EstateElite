const { Op, literal, fn, col } = require('sequelize');
const sequelize = require('../config/database');
const { Propiedad, PropiedadImagen, User } = require('../models');
const path = require('path');
const fs = require('fs');

// GET /api/propiedades
const listar = async (req, res) => {
  try {
    const {
      busqueda, tipo, operacion, page = 1, limit = 6,
      tipos, precioMin, precioMax, recamaras, banos, metrosMin, metrosMax,
    } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const where = { activo: true };

    if (busqueda) {
      where[Op.or] = [
        { titulo:  { [Op.like]: `%${busqueda}%` } },
        { ciudad:  { [Op.like]: `%${busqueda}%` } },
        { colonia: { [Op.like]: `%${busqueda}%` } },
        { direccion: { [Op.like]: `%${busqueda}%` } },
      ];
    }

    // tipos (comma-separated) takes precedence over legacy tipo param
    if (tipos) {
      const arr = tipos.split(',').map((t) => t.trim()).filter(Boolean);
      if (arr.length) where.tipo = { [Op.in]: arr };
    } else if (tipo) {
      where.tipo = tipo;
    }

    if (operacion) where.operacion = operacion;

    if (precioMin || precioMax) {
      where.precio = {};
      if (precioMin) where.precio[Op.gte] = parseFloat(precioMin);
      if (precioMax) where.precio[Op.lte] = parseFloat(precioMax);
    }

    if (recamaras) {
      where.recamaras = recamaras === '4+' ? { [Op.gte]: 4 } : parseInt(recamaras);
    }

    if (banos) {
      where.banos = banos === '4+' ? { [Op.gte]: 4 } : parseFloat(banos);
    }

    if (metrosMin || metrosMax) {
      where.metros_cuadrados = {};
      if (metrosMin) where.metros_cuadrados[Op.gte] = parseFloat(metrosMin);
      if (metrosMax) where.metros_cuadrados[Op.lte] = parseFloat(metrosMax);
    }

    const { count, rows } = await Propiedad.findAndCountAll({
      where,
      include: [
        {
          model: PropiedadImagen,
          as: 'imagenes',
          limit: 1,
          order: [['orden', 'ASC']],
        },
        {
          model: User,
          as: 'agente',
          attributes: ['id', 'nombre', 'email', 'avatar', 'telefono'],
        },
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset,
      distinct: true,
    });

    return res.json({
      propiedades: rows,
      total: count,
      pagina: parseInt(page),
      totalPaginas: Math.ceil(count / parseInt(limit)),
    });
  } catch (error) {
    console.error('Error en listar propiedades:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

// GET /api/propiedades/:id
const obtener = async (req, res) => {
  try {
    const propiedad = await Propiedad.findByPk(req.params.id, {
      include: [
        { model: PropiedadImagen, as: 'imagenes', order: [['orden', 'ASC']] },
        { model: User, as: 'agente', attributes: ['id', 'nombre', 'email', 'avatar', 'telefono'] },
      ],
    });

    if (!propiedad || !propiedad.activo) {
      return res.status(404).json({ mensaje: 'Propiedad no encontrada' });
    }

    return res.json({ propiedad });
  } catch (error) {
    console.error('Error en obtener propiedad:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

// POST /api/propiedades  (agente/admin)
const crear = async (req, res) => {
  try {
    const {
      titulo, descripcion, precio, tipo, operacion,
      direccion, colonia, ciudad,
      metros_cuadrados, recamaras, banos, estacionamientos,
    } = req.body;

    if (!titulo || !precio || !tipo || !operacion || !ciudad) {
      return res.status(400).json({ error: 'Título, precio, tipo, operación y ciudad son requeridos' });
    }

    const propiedad = await Propiedad.create({
      titulo, descripcion, precio, tipo, operacion,
      direccion, colonia, ciudad,
      metros_cuadrados, recamaras, banos, estacionamientos,
      agente_id: req.user.id,
    });

    return res.status(201).json({ mensaje: 'Propiedad creada', propiedad });
  } catch (error) {
    console.error('Error en crear propiedad:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

// PUT /api/propiedades/:id  (agente dueño o admin)
const actualizar = async (req, res) => {
  try {
    const propiedad = await Propiedad.findByPk(req.params.id);
    if (!propiedad) return res.status(404).json({ mensaje: 'Propiedad no encontrada' });

    if (req.user.rol !== 'admin' && propiedad.agente_id !== req.user.id) {
      return res.status(403).json({ mensaje: 'Sin permiso para editar esta propiedad' });
    }

    // Whitelist de campos permitidos — evitar mass assignment
    const {
      titulo, descripcion, precio, tipo, operacion,
      direccion, colonia, ciudad,
      metros_cuadrados, recamaras, banos, estacionamientos,
      latitud, longitud, estado,
    } = req.body;

    await propiedad.update({
      titulo, descripcion, precio, tipo, operacion,
      direccion, colonia, ciudad,
      metros_cuadrados, recamaras, banos, estacionamientos,
      latitud, longitud, estado,
    });
    return res.json({ mensaje: 'Propiedad actualizada', propiedad });
  } catch (error) {
    console.error('Error en actualizar propiedad:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

// DELETE /api/propiedades/:id  (agente dueño o admin)
const eliminar = async (req, res) => {
  try {
    const propiedad = await Propiedad.findByPk(req.params.id);
    if (!propiedad) return res.status(404).json({ mensaje: 'Propiedad no encontrada' });

    if (req.user.rol !== 'admin' && propiedad.agente_id !== req.user.id) {
      return res.status(403).json({ mensaje: 'Sin permiso para eliminar esta propiedad' });
    }

    await propiedad.update({ activo: false });
    return res.json({ mensaje: 'Propiedad eliminada correctamente' });
  } catch (error) {
    console.error('Error en eliminar propiedad:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

// POST /api/propiedades/:id/imagenes  (agente dueño o admin)
const subirImagenes = async (req, res) => {
  try {
    const propiedad = await Propiedad.findByPk(req.params.id);
    if (!propiedad) return res.status(404).json({ mensaje: 'Propiedad no encontrada' });

    if (req.user.rol !== 'admin' && propiedad.agente_id !== req.user.id) {
      return res.status(403).json({ mensaje: 'Sin permiso' });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ mensaje: 'No se enviaron imágenes' });
    }

    const ultimoOrden = await PropiedadImagen.max('orden', {
      where: { propiedad_id: propiedad.id },
    }) || 0;

    // etiquetas viene como JSON string o array de strings en el body
    let etiquetas = [];
    try {
      etiquetas = typeof req.body.etiquetas === 'string'
        ? JSON.parse(req.body.etiquetas)
        : (req.body.etiquetas || []);
    } catch { etiquetas = []; }

    const esPortadaBase = ultimoOrden === 0; // primer lote = primera imagen es portada

    const imagenes = await Promise.all(
      req.files.map((file, i) =>
        PropiedadImagen.create({
          url: file.filename,
          orden: ultimoOrden + i + 1,
          etiqueta: etiquetas[i] || (esPortadaBase && i === 0 ? 'portada' : null),
          propiedad_id: propiedad.id,
        })
      )
    );

    return res.status(201).json({ mensaje: 'Imágenes subidas', imagenes });
  } catch (error) {
    console.error('Error subiendo imágenes:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

// DELETE /api/propiedades/:id/imagenes/:imagenId
const eliminarImagen = async (req, res) => {
  try {
    const imagen = await PropiedadImagen.findByPk(req.params.imagenId);
    if (!imagen) return res.status(404).json({ mensaje: 'Imagen no encontrada' });

    const propiedad = await Propiedad.findByPk(req.params.id);
    if (req.user.rol !== 'admin' && propiedad.agente_id !== req.user.id) {
      return res.status(403).json({ mensaje: 'Sin permiso' });
    }

    const filePath = path.join(__dirname, '..', imagen.url);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

    await imagen.destroy();
    return res.json({ mensaje: 'Imagen eliminada' });
  } catch (error) {
    console.error('Error eliminando imagen:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

// GET /api/propiedades/cercanas?lat=&lng=&radio=&excluirId=
const cercanas = async (req, res) => {
  try {
    const { lat, lng, radio = 5, excluirId } = req.query;
    if (!lat || !lng) return res.status(400).json({ mensaje: 'lat y lng son requeridos' });

    const latF = parseFloat(lat);
    const lngF = parseFloat(lng);
    const radioKm = parseFloat(radio);

    // Haversine en SQL
    const distanciaExpr = literal(
      `(6371 * acos(cos(radians(${latF})) * cos(radians(latitud)) * cos(radians(longitud) - radians(${lngF})) + sin(radians(${latF})) * sin(radians(latitud))))`
    );

    const where = {
      activo: true,
      latitud: { [Op.not]: null },
      longitud: { [Op.not]: null },
    };
    if (excluirId) where.id = { [Op.ne]: excluirId };

    const propiedades = await Propiedad.findAll({
      where,
      attributes: {
        include: [[distanciaExpr, 'distancia_km']],
      },
      include: [{ model: PropiedadImagen, as: 'imagenes', limit: 1, order: [['orden', 'ASC']] }],
      having: literal(`distancia_km < ${radioKm}`),
      order: [[literal('distancia_km'), 'ASC']],
      limit: 6,
    });

    return res.json({ propiedades });
  } catch (error) {
    console.error('Error en cercanas:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

// GET /api/propiedades/mis-propiedades  (agente)
const misPropiedades = async (req, res) => {
  try {
    const propiedades = await Propiedad.findAll({
      where: { agente_id: req.user.id },
      include: [{ model: PropiedadImagen, as: 'imagenes', limit: 1, order: [['orden', 'ASC']] }],
      order: [['created_at', 'DESC']],
    });
    return res.json({ propiedades });
  } catch (error) {
    console.error('Error en mis propiedades:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

// PATCH /api/propiedades/:id/toggle  (agente dueño o admin)
const togglePropiedad = async (req, res) => {
  try {
    const propiedad = await Propiedad.findByPk(req.params.id);
    if (!propiedad) return res.status(404).json({ mensaje: 'Propiedad no encontrada' });
    if (req.user.rol !== 'admin' && propiedad.agente_id !== req.user.id) {
      return res.status(403).json({ mensaje: 'Sin permisos para modificar esta propiedad' });
    }
    await propiedad.update({ activo: !propiedad.activo });
    return res.json({ activo: propiedad.activo, mensaje: propiedad.activo ? 'Propiedad activada' : 'Propiedad desactivada' });
  } catch (error) {
    console.error('Error en togglePropiedad:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

// GET /api/propiedades/:id/similares
const similares = async (req, res) => {
  try {
    const propiedad = await Propiedad.findByPk(req.params.id);
    if (!propiedad) return res.status(404).json({ mensaje: 'Propiedad no encontrada' });

    const precioNum = parseFloat(propiedad.precio);
    const propiedades = await Propiedad.findAll({
      where: {
        id:      { [Op.ne]: propiedad.id },
        tipo:    propiedad.tipo,
        activo:  true,
        precio:  { [Op.between]: [precioNum * 0.65, precioNum * 1.35] },
      },
      include: [
        { model: PropiedadImagen, as: 'imagenes', limit: 1, order: [['orden', 'ASC']] },
        { model: User, as: 'agente', attributes: ['id', 'nombre', 'avatar'] },
      ],
      order: [['created_at', 'DESC']],
      limit: 3,
    });
    return res.json({ propiedades });
  } catch (error) {
    console.error('Error en similares:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

module.exports = { listar, obtener, crear, actualizar, eliminar, subirImagenes, eliminarImagen, misPropiedades, cercanas, togglePropiedad, similares };
