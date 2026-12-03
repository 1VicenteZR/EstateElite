const express = require('express');
const router  = express.Router();
const multer  = require('multer');
const path    = require('path');
const { verifyToken } = require('../middleware/auth');
const { obtenerPerfil, actualizarPerfil, cambiarPassword, subirAvatar } = require('../controllers/perfilController');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `avatar-${req.user.id}-${unique}${path.extname(file.originalname)}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ok = /jpeg|jpg|png|webp/.test(path.extname(file.originalname).toLowerCase())
            && /jpeg|jpg|png|webp/.test(file.mimetype);
    cb(ok ? null : new Error('Solo imágenes jpeg/png/webp'), ok);
  },
});

router.use(verifyToken);
router.get('/',          obtenerPerfil);
router.put('/',          actualizarPerfil);
router.put('/password',  cambiarPassword);
router.post('/avatar',   upload.single('avatar'), subirAvatar);

module.exports = router;
