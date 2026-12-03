const express = require('express');
const router  = express.Router();
const { verifyToken, verifyRole } = require('../middleware/auth');
const {
  listarUsuarios, crearUsuario, actualizarUsuario, eliminarUsuario,
  listarTodasPropiedades, togglePropiedad, eliminarPropiedad,
} = require('../controllers/adminController');

router.use(verifyToken, verifyRole('admin'));

// Usuarios
router.get('/usuarios',          listarUsuarios);
router.post('/usuarios',         crearUsuario);
router.put('/usuarios/:id',      actualizarUsuario);
router.delete('/usuarios/:id',   eliminarUsuario);

// Propiedades
router.get('/propiedades',                    listarTodasPropiedades);
router.patch('/propiedades/:id/toggle',       togglePropiedad);
router.delete('/propiedades/:id',             eliminarPropiedad);

module.exports = router;
