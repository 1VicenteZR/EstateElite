const express = require('express');
const router = express.Router();
const { register, login, me, logout } = require('../controllers/authController');
const { verifyToken } = require('../middleware/auth');

// Públicas
router.post('/register', register);
router.post('/login', login);

// Protegidas
router.get('/me', verifyToken, me);
router.post('/logout', verifyToken, logout);

module.exports = router;
