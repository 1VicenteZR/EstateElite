const express = require('express');
const router  = express.Router();
const { verifyToken, verifyRole } = require('../middleware/auth');
const { perfilPublico, listarResenas, crearResena } = require('../controllers/agentesController');

router.get('/:id',         perfilPublico);
router.get('/:id/resenas', listarResenas);
router.post('/:id/resenas', verifyToken, verifyRole('comprador'), crearResena);

module.exports = router;
