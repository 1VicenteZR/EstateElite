const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const { stats, propiedades, actividad, compradorStats, adminStats } = require('../controllers/dashboardController');

router.use(verifyToken);

// Agente
router.get('/stats', stats);
router.get('/propiedades', propiedades);
router.get('/actividad', actividad);

// Comprador
router.get('/comprador', compradorStats);

// Admin
router.get('/admin', adminStats);

module.exports = router;
