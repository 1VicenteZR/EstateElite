process.env.JWT_SECRET = 'secreto-de-pruebas';
process.env.NODE_ENV = 'test';
process.env.FRONTEND_URL = 'http://localhost:5173';
delete process.env.METRICS_TOKEN;
