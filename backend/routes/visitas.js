const express = require('express');
const router  = express.Router();
const { verifyToken, verifyRole } = require('../middleware/auth');
const { solicitar, listar, actualizar } = require('../controllers/visitasController');

router.use(verifyToken);

router.post('/',      verifyRole('comprador'), solicitar);
router.get('/',       listar);
router.patch('/:id',  actualizar);

module.exports = router;
