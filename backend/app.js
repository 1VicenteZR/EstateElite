// Aplicación Express (sin arrancar el servidor) para poder probarla con supertest.
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { sequelize } = require('./models');
const { metricsMiddleware, metricsHandler, appErrorsTotal } = require('./metrics');
const pkg = require('./package.json');

if (!fs.existsSync('uploads')) fs.mkdirSync('uploads');

const app = express();

// CORS — orígenes permitidos desde variable de entorno
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim());

app.use(cors({
  origin: (origin, callback) => {
    // Sin cabecera Origin = petición del mismo origen, curl o monitoreo: no aplica CORS.
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error(`Origen no permitido por CORS: ${origin}`));
  },
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Métricas Prometheus
app.use(metricsMiddleware);
app.get('/metrics', metricsHandler);

// Servir imágenes subidas
app.use('/uploads', express.static('uploads'));

// Rutas
app.use('/api/auth', require('./routes/auth'));
app.use('/api/propiedades', require('./routes/propiedades'));
app.use('/api/favoritos', require('./routes/favoritos'));
app.use('/api/conversaciones', require('./routes/conversaciones'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/admin',    require('./routes/admin'));
app.use('/api/agentes',  require('./routes/agentes'));
app.use('/api/perfil',   require('./routes/perfil'));
app.use('/api/visitas',   require('./routes/visitas'));
app.use('/api/contenido', require('./routes/contenido'));

// Health check (lo usan Railway, el pipeline y el monitoreo de disponibilidad)
app.get('/api/health', async (req, res) => {
  let database = 'ok';
  try {
    await sequelize.authenticate();
  } catch (e) {
    database = 'error';
  }
  const status = database === 'ok' ? 'ok' : 'degradado';
  res.status(database === 'ok' ? 200 : 503).json({
    status,
    app: 'EstateElite API',
    version: pkg.version,
    commit: (process.env.RAILWAY_GIT_COMMIT_SHA || 'local').slice(0, 7),
    database,
    uptime: Math.round(process.uptime()),
  });
});

// En producción el mismo servicio sirve el frontend compilado (frontend/dist)
const distPath = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get(/^\/(?!api\/|uploads\/|metrics).*/, (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

// 404
app.use((req, res) => {
  res.status(404).json({ mensaje: 'Ruta no encontrada' });
});

// Error global
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  appErrorsTotal.inc();
  console.error(err.stack);
  res.status(500).json({ mensaje: 'Error interno del servidor' });
});

module.exports = app;
