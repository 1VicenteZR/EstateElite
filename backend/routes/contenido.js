const express = require('express');
const router  = express.Router();
const { verifyToken, verifyRole } = require('../middleware/auth');
const { obtener, guardar } = require('../controllers/contenidoController');

// GET — público (cualquiera puede leer el contenido de las páginas)
router.get('/:pagina', obtener);

// PUT — solo admin
router.put('/:pagina', verifyToken, verifyRole('admin'), guardar);

module.exports = router;
