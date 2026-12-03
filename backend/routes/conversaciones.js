const express = require('express');
const router = express.Router();
const { verifyToken, verifyRole } = require('../middleware/auth');
const { listar, noLeidos, obtenerMensajes, iniciar, enviar } = require('../controllers/conversacionesController');

router.use(verifyToken);

router.get('/no-leidos', noLeidos);
router.get('/', listar);
router.post('/', verifyRole('comprador'), iniciar);   // solo compradores inician
router.get('/:id/mensajes', obtenerMensajes);
router.post('/:id/mensajes', enviar);

module.exports = router;
