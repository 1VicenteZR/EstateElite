# EstateElite 🏠

Plataforma de bienes raíces: publicación y búsqueda de propiedades, mapa, favoritos, mensajería entre compradores y agentes, perfiles y paneles por rol.

**Stack:** React 18 + Vite + Tailwind (frontend) · Node.js + Express + Sequelize (backend) · MySQL 8

[![CI/CD EstateElite](../../actions/workflows/ci-cd.yml/badge.svg)](../../actions/workflows/ci-cd.yml)

---

## Estructura del proyecto

```
EstateElite/
├── .github/
│   ├── workflows/ci-cd.yml        → Pipeline de GitHub Actions
│   └── scripts/                   → Scripts auxiliares del pipeline
├── backend/                       → API Express + Sequelize
│   ├── app.js                     → Aplicación Express (rutas, métricas, estáticos)
│   ├── server.js                  → Conexión a BD y arranque
│   ├── metrics.js                 → Métricas Prometheus (/metrics)
│   ├── tests/                     → Pruebas Jest + Supertest
│   ├── controllers/ models/ routes/ middleware/ config/
├── frontend/                      → React + Vite
│   └── src/utils/__tests__/       → Pruebas Vitest
├── monitoring/                    → Prometheus + Grafana + Blackbox + exporter CI/CD
├── docs/                          → Manual de procedimientos
├── railway.json                   → Configuración de despliegue en Railway
├── sonar-project.properties       → Configuración de SonarQube Cloud
└── package.json                   → Scripts de build/start para producción
```

## Ramas de trabajo

| Rama | Uso |
|---|---|
| `main` | Producción. Cada push que pasa el pipeline se despliega en Railway. |
| `develop` | Integración de cambios antes de pasar a `main`. |
| `feature/<nombre>` | Desarrollo de cada funcionalidad; se integra a `develop` por pull request. |

---

## Requisitos para ejecutar la aplicación

| Requisito | Versión |
|---|---|
| Node.js | 20 o superior |
| npm | 10 o superior |
| MySQL | 8.x (local con Laragon/XAMPP o en Railway) |
| Docker Desktop | Solo para el stack de monitoreo |

### Variables de entorno (`backend/.env`)

| Variable | Descripción |
|---|---|
| `PORT` | Puerto de la API (por defecto 4000) |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Conexión a MySQL en local |
| `MYSQL_URL` / `DATABASE_URL` | Alternativa: URL completa de MySQL (la usa Railway) |
| `JWT_SECRET` | Secreto para firmar los tokens |
| `JWT_EXPIRES_IN` | Vigencia del token (ej. `7d`) |
| `NODE_ENV` | `development` o `production` |
| `FRONTEND_URL` | Orígenes permitidos por CORS, separados por coma |
| `ADMIN_DEFAULT_PASSWORD` | Contraseña del admin que se crea al primer arranque |
| `METRICS_TOKEN` | (Opcional) Token Bearer que protege `/metrics` |

### Ejecución en local

```bash
# 1. Backend (crea las tablas automáticamente)
cd backend
cp .env.example .env      # completar credenciales
npm install
npm run dev               # http://localhost:4000

# 2. Frontend
cd frontend
npm install
npm run dev               # http://localhost:5173

# 3. Datos de ejemplo (opcional)
cd backend && node seed.js
```

### Pruebas

```bash
npm test --prefix backend     # Jest + Supertest con cobertura
npm test --prefix frontend    # Vitest
```

### Producción (como en Railway)

```bash
npm run build   # compila el frontend e instala el backend
npm start       # la API sirve también el frontend compilado
```

---

## CI/CD, despliegue y monitoreo

El procedimiento completo (GitHub, GitHub Actions, SonarQube Cloud, Railway, Prometheus y Grafana) está en [docs/manual-procedimientos.md](docs/manual-procedimientos.md).

## Roles

| Rol | Permisos |
|-----|----------|
| `admin` | Gestión de usuarios, propiedades y contenido del sitio |
| `agente` | CRUD de sus propiedades, mensajes y visitas |
| `comprador` | Buscar y filtrar, favoritos, comparador, mensajes |
