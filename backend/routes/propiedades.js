const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { verifyToken, verifyRole } = require('../middleware/auth');
const {
  listar, obtener, crear, actualizar, eliminar,
  subirImagenes, eliminarImagen, misPropiedades, cercanas, togglePropiedad, similares,
} = require('../controllers/propiedadesController');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `prop-${unique}${path.extname(file.originalname)}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    cb(ext && mime ? null : new Error('Solo imágenes jpeg/png/webp'), ext && mime);
  },
});

// Públicas
router.get('/', listar);
router.get('/mis-propiedades', verifyToken, verifyRole('agente', 'admin'), misPropiedades);
router.get('/cercanas', cercanas);
router.get('/:id/similares', similares);
router.get('/:id', obtener);

// Protegidas — agente / admin
router.post('/', verifyToken, verifyRole('agente', 'admin'), crear);
router.put('/:id', verifyToken, verifyRole('agente', 'admin'), actualizar);
router.delete('/:id', verifyToken, verifyRole('agente', 'admin'), eliminar);

// Toggle activo/inactivo (agente dueño o admin)
router.patch('/:id/toggle', verifyToken, verifyRole('agente', 'admin'), togglePropiedad);

// Imágenes
router.post('/:id/imagenes', verifyToken, verifyRole('agente', 'admin'), upload.array('imagenes', 10), subirImagenes);
router.delete('/:id/imagenes/:imagenId', verifyToken, verifyRole('agente', 'admin'), eliminarImagen);

module.exports = router;
