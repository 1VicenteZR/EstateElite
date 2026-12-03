// Métricas Prometheus de la API (prom-client).
// Expone métricas por defecto de Node.js y métricas HTTP propias.
const client = require('prom-client');

const register = new client.Registry();
register.setDefaultLabels({ app: 'estateelite' });
client.collectDefaultMetrics({ register });

const httpRequestsTotal = new client.Counter({
  name: 'http_requests_total',
  help: 'Total de peticiones HTTP recibidas',
  labelNames: ['method', 'route', 'status'],
  registers: [register],
});

const httpRequestDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duración de las peticiones HTTP en segundos',
  labelNames: ['method', 'route', 'status'],
  buckets: [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2, 5],
  registers: [register],
});

const appErrorsTotal = new client.Counter({
  name: 'app_errors_total',
  help: 'Errores no controlados capturados por el manejador global',
  registers: [register],
});

// Normaliza la ruta para no crear una serie por cada id distinto.
const routeLabel = (req) => {
  if (req.route && req.route.path) return `${req.baseUrl}${req.route.path}`;
  if (req.originalUrl.startsWith('/api/')) return 'api_no_encontrada';
  return 'estaticos';
};

const metricsMiddleware = (req, res, next) => {
  if (req.path === '/metrics') return next();
  const end = httpRequestDuration.startTimer();
  res.on('finish', () => {
    const labels = { method: req.method, route: routeLabel(req), status: String(res.statusCode) };
    end(labels);
    httpRequestsTotal.inc(labels);
  });
  next();
};

// Si METRICS_TOKEN está definido, /metrics exige "Authorization: Bearer <token>".
const metricsHandler = async (req, res) => {
  const token = process.env.METRICS_TOKEN;
  if (token && req.headers.authorization !== `Bearer ${token}`) {
    return res.status(401).json({ mensaje: 'No autorizado' });
  }
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
};

module.exports = { register, metricsMiddleware, metricsHandler, appErrorsTotal };
