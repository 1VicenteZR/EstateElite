const { ContenidoPagina } = require('../models');

const PAGINAS_VALIDAS = ['terminos', 'privacidad', 'cookies', 'nosotros', 'contacto'];

const obtener = async (req, res) => {
  const { pagina } = req.params;
  if (!PAGINAS_VALIDAS.includes(pagina)) return res.status(404).json({ mensaje: 'Página no válida' });
  try {
    const registro = await ContenidoPagina.findByPk(pagina);
    return res.json({ datos: registro ? registro.datos : null });
  } catch (err) {
    return res.status(500).json({ mensaje: 'Error al obtener contenido' });
  }
};

const guardar = async (req, res) => {
  const { pagina } = req.params;
  if (!PAGINAS_VALIDAS.includes(pagina)) return res.status(404).json({ mensaje: 'Página no válida' });
  const { datos } = req.body;
  if (!datos) return res.status(400).json({ mensaje: 'Se requieren datos' });
  try {
    const [registro] = await ContenidoPagina.upsert({ pagina, datos });
    return res.json({ mensaje: 'Contenido guardado', datos: registro.datos });
  } catch (err) {
    return res.status(500).json({ mensaje: 'Error al guardar contenido' });
  }
};

module.exports = { obtener, guardar };
