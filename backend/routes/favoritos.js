const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const { toggle, listar, listarIds } = require('../controllers/favoritosController');

router.use(verifyToken);

router.get('/', listar);
router.get('/ids', listarIds);
router.post('/:propiedadId', toggle);

module.exports = router;
