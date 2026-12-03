# Manual de procedimientos — CI/CD, despliegue y monitoreo de EstateElite

Este manual describe paso a paso cómo reproducir la configuración del proceso de integración y despliegue continuo de EstateElite: repositorio en GitHub, pipeline en GitHub Actions, análisis de calidad con SonarQube Cloud, despliegue en Railway y monitoreo con Prometheus y Grafana.

## Índice

1. [Arquitectura general](#1-arquitectura-general)
2. [Servicios involucrados](#2-servicios-involucrados)
3. [Fase 1. Preparación del entorno y repositorio](#3-fase-1-preparación-del-entorno-y-repositorio)
4. [Fase 2. Integración continua con GitHub Actions y SonarQube](#4-fase-2-integración-continua-con-github-actions-y-sonarqube)
5. [Fase 3. Despliegue en Railway](#5-fase-3-despliegue-en-railway)
6. [Fase 4. Monitoreo con Prometheus y Grafana](#6-fase-4-monitoreo-con-prometheus-y-grafana)
7. [Fase 5. Pruebas e incidencias controladas](#7-fase-5-pruebas-e-incidencias-controladas)
8. [Operación diaria y solución de problemas](#8-operación-diaria-y-solución-de-problemas)

---

## 1. Arquitectura general

```
 Desarrollador
     │ git push (feature/* → develop → main)
     ▼
 ┌──────────────┐   dispara   ┌─────────────────────────────────────────────┐
 │    GitHub     │───────────▶│ GitHub Actions: CI/CD EstateElite            │
 │ (repositorio) │            │  1. Pruebas backend (Jest + Supertest)       │
 └──────────────┘            │  2. Pruebas y build frontend (Vitest + Vite) │
     │                        │  3. Análisis de calidad (SonarQube Cloud)    │
     │ "Wait for CI"          │  4. Verificar despliegue (/api/health)       │
     ▼                        └─────────────────────────────────────────────┘
 ┌───────────────────────────────┐
 │ Railway                        │
 │  · Servicio EstateElite        │  ← build: compila frontend, instala backend
 │    (Express sirve API + React) │  ← healthcheck: /api/health
 │  · MySQL                       │
 └───────────────────────────────┘
     ▲ /metrics, /api/health
     │
 ┌──────────────────────────────── Docker local (monitoring/) ──┐
 │ Prometheus ◀── Blackbox (disponibilidad HTTP)                  │
 │     ▲     ◀── cicd-exporter (API de GitHub Actions y Sonar)    │
 │     └──── Grafana: dashboard "EstateElite · CI/CD y monitoreo" │
 └────────────────────────────────────────────────────────────────┘
```

**Flujo:** cada push ejecuta el pipeline. Si el pipeline de `main` termina en verde, Railway construye y publica la nueva versión automáticamente. Prometheus recolecta métricas del pipeline, de la calidad del código y de la app desplegada; Grafana las muestra en un dashboard.

## 2. Servicios involucrados

| Servicio | Función | Plan | Dónde se configura |
|---|---|---|---|
| GitHub | Repositorio y control de versiones | Gratis | `github.com` |
| GitHub Actions | Automatización de CI/CD | Gratis (2 000 min/mes en repos privados, ilimitado en públicos) | `.github/workflows/ci-cd.yml` |
| SonarQube Cloud (SonarCloud) | Análisis de calidad del código | Gratis para repos públicos | `sonar-project.properties` |
| Railway | Hosting de la app y MySQL | Prueba gratuita / plan Hobby | `railway.json` + panel web |
| Prometheus | Recolección de métricas | Software libre (Docker) | `monitoring/prometheus/` |
| Blackbox Exporter | Pruebas de disponibilidad HTTP | Software libre (Docker) | `monitoring/blackbox/` |
| cicd-exporter | Métricas de GitHub Actions y SonarQube | Desarrollo propio (Node.js) | `monitoring/cicd-exporter/` |
| Grafana | Dashboard de monitoreo | Software libre (Docker) | `monitoring/grafana/` |

> SonarQube Cloud es la versión en la nube de SonarQube; se usa porque no requiere servidor propio y es gratuita para proyectos públicos.

---

## 3. Fase 1. Preparación del entorno y repositorio

### 3.1 Requisitos

- Node.js 20+, npm 10+, Git, MySQL 8 (Laragon) y Docker Desktop.
- Cuentas en GitHub, Railway y SonarQube Cloud (se puede entrar a las dos últimas con la cuenta de GitHub).

### 3.2 Crear el repositorio en GitHub

1. Entrar a <https://github.com/new>.
2. Nombre: `estateelite`. Visibilidad: **Public** (necesario para SonarQube Cloud gratis). No agregar README ni `.gitignore` (ya existen).
3. Desde la carpeta del proyecto:

```powershell
git remote add origin https://github.com/<usuario>/estateelite.git
git push -u origin main
git push -u origin develop
```

4. Agregar a los integrantes del equipo en **Settings → Collaborators**.

### 3.3 Estrategia de ramas

| Rama | Propósito | Reglas |
|---|---|---|
| `main` | Código en producción | Solo recibe merges desde `develop` por pull request. Se despliega automáticamente. |
| `develop` | Integración | Recibe pull requests de las ramas `feature/*`. |
| `feature/<nombre>` | Una funcionalidad o corrección | Se crea desde `develop`. |

Proteger `main` en **Settings → Branches → Add branch ruleset**: requerir pull request y que pasen los checks *Pruebas backend* y *Pruebas y build frontend*.

Flujo de trabajo de cada integrante:

```powershell
git checkout develop
git pull
git checkout -b feature/mi-cambio
# ... cambios ...
git add .
git commit -m "feat: descripción del cambio"
git push -u origin feature/mi-cambio
# Abrir pull request feature/mi-cambio → develop en GitHub
```

### 3.4 Estructura del proyecto

Ver la sección *Estructura del proyecto* del [README](../README.md). Los requisitos y variables de entorno también están documentados ahí.

---

## 4. Fase 2. Integración continua con GitHub Actions y SonarQube

### 4.1 Pipeline

Archivo: `.github/workflows/ci-cd.yml`. Se ejecuta con cada push a `main`, `develop` y `feature/**`, con cada pull request hacia `main` o `develop`, y manualmente (*Run workflow*).

| Job | Qué hace |
|---|---|
| **Pruebas backend** | `npm ci` (instalación de dependencias con caché) y `npm run test:ci` (Jest + Supertest con cobertura). Publica los resultados como anotación y tabla en el resumen, y guarda `lcov.info`. |
| **Pruebas y build frontend** | `npm ci`, `npm run test:ci` (Vitest con cobertura), guarda `lcov.info` y `npm run build` (Vite). |
| **Análisis de calidad (SonarQube Cloud)** | Descarga la cobertura de backend y frontend y ejecuta el escáner de SonarQube (`sonarqube-scan-action@v6`). |
| **Verificar disponibilidad en producción** | Solo en `main`: consulta `/api/health` de la URL pública hasta recibir `200` (máx. 10 min). Como Railway espera a que el pipeline termine ("Wait for CI"), confirma que producción está sana antes de liberar el cambio; el commit desplegado se ve en el campo `commit` de `/api/health`. |

El script `.github/scripts/reportar-pruebas.js` convierte el JSON de Jest/Vitest en una anotación `resultados-pruebas` (`suite=backend passed=23 failed=0 total=23`) que después lee el monitoreo.

### 4.2 Pruebas automatizadas

| Suite | Archivo | Qué valida |
|---|---|---|
| Backend | `backend/tests/health.test.js` | Health check con BD disponible / caída, 404 y CORS |
| Backend | `backend/tests/metrics.test.js` | Endpoint `/metrics` y su protección con token |
| Backend | `backend/tests/auth.middleware.test.js` | Verificación de JWT (sin token, inválido, expirado, usuario inactivo) y de roles |
| Backend | `backend/tests/auth.api.test.js` | Login y registro (validaciones, credenciales, rol forzado a comprador) |
| Frontend | `frontend/src/utils/__tests__/formato.test.js` | Formato de precios en MXN y rentas mensuales |
| Frontend | `frontend/src/utils/__tests__/imgUrl.test.js` | Construcción de rutas de imágenes |

Las pruebas del backend sustituyen la base de datos con *mocks* (`jest.spyOn`), por lo que el pipeline no necesita MySQL.

Ejecutarlas en local:

```powershell
npm test --prefix backend
npm test --prefix frontend
```

### 4.3 Configurar SonarQube Cloud

1. Entrar a <https://sonarcloud.io> con la cuenta de GitHub.
2. **+ → Analyze new project → Import an organization**: elegir la cuenta u organización de GitHub y darle acceso al repositorio `estateelite`.
3. Seleccionar el repositorio y elegir **With GitHub Actions** como método de análisis.
4. En **Administration → Analysis Method** desactivar *Automatic Analysis* (si no, choca con el análisis del pipeline).
5. Copiar el **SONAR_TOKEN** que muestra SonarQube Cloud.
6. En GitHub: **Settings → Secrets and variables → Actions → New repository secret**: nombre `SONAR_TOKEN`, valor el token.
7. Editar `sonar-project.properties` con la organización y la clave del proyecto que muestra SonarQube Cloud (*Information* del proyecto):

```properties
sonar.organization=<organizacion>
sonar.projectKey=<organizacion>_estateelite
```

8. Hacer commit y push. El job **Análisis de calidad** publicará bugs, vulnerabilidades, code smells, cobertura y duplicación. Mientras no exista el secreto, el job termina con un aviso en lugar de fallar.

### 4.4 Verificar el pipeline

- Pestaña **Actions** del repositorio → ejecución más reciente.
- Cada job muestra sus pasos; el **Summary** muestra la tabla de pruebas.
- Evidencias sugeridas: captura de una ejecución exitosa (todo en verde) y de una fallida (ver Fase 5).

---

## 5. Fase 3. Despliegue en Railway

La app se despliega como **un solo servicio**: el build compila el frontend y Express lo sirve junto con la API. Así el frontend usa `/api` en el mismo dominio y no hay que configurar CORS entre dominios.

### 5.1 Crear el proyecto

1. Entrar a <https://railway.com> con la cuenta de GitHub.
2. **New Project → Deploy from GitHub repo** → elegir `estateelite`. Railway lee `railway.json`:
   - Build: `npm run build` (instala y compila el frontend, instala dependencias de producción del backend).
   - Start: `cd backend && node server.js`.
   - Healthcheck: `/api/health` (si no responde 200, Railway no publica la versión nueva).
3. En el mismo proyecto: **+ Create → Database → MySQL**.

### 5.2 Variables de entorno

En el servicio de la app → **Variables**:

| Variable | Valor |
|---|---|
| `MYSQL_URL` | `${{MySQL.MYSQL_URL}}` (referencia a la base de datos de Railway) |
| `JWT_SECRET` | Cadena aleatoria larga |
| `JWT_EXPIRES_IN` | `7d` |
| `NODE_ENV` | `production` |
| `FRONTEND_URL` | `https://<dominio>.up.railway.app` |
| `ADMIN_DEFAULT_PASSWORD` | Contraseña del administrador inicial |
| `METRICS_TOKEN` | (Opcional) Cadena aleatoria que protege `/metrics`; si se usa, poner el mismo valor en `monitoring/.env` |

Generar valores aleatorios:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 5.3 Dominio público y archivos subidos

1. **Settings → Networking → Generate Domain**. Esa es la URL pública de la aplicación.
2. Las imágenes que suben los usuarios se guardan en `backend/uploads`. Para que no se pierdan en cada despliegue: **+ Create → Volume**, conectado al servicio, con *mount path* `/app/backend/uploads`.

### 5.4 Despliegue automático desde `main`

1. Servicio → **Settings → Source**: rama `main`, *Automatic deploys* activado.
2. Activar **Wait for CI**: Railway espera a que el pipeline de GitHub Actions termine en verde antes de desplegar. Si el pipeline falla, la versión con errores no llega a producción.
3. La URL pública (`https://estateelite-production.up.railway.app`) está como valor por defecto en el pipeline. Si cambia, crear en GitHub **Settings → Secrets and variables → Actions → Variables** la variable `APP_URL` con la nueva URL.

### 5.5 Datos de ejemplo (opcional)

Con la CLI de Railway (`npm i -g @railway/cli`):

```powershell
railway login
railway link
railway run --service <servicio-app> node backend/seed.js
```

### 5.6 Comprobación

- `https://<dominio>/api/health` → `{"status":"ok","commit":"abc1234","database":"ok",...}`
- `https://<dominio>/` → página principal de EstateElite.
- Pestaña **Deployments** de Railway → historial de despliegues y logs de build.

---

## 6. Fase 4. Monitoreo con Prometheus y Grafana

### 6.1 Qué se monitorea

| Aspecto requerido | Fuente | Métrica / panel |
|---|---|---|
| Estado de las ejecuciones del pipeline | API de GitHub Actions → cicd-exporter | `cicd_last_run_success`, `cicd_runs_total`, `cicd_success_ratio`, tabla de historial |
| Tiempo de ejecución de los procesos | API de GitHub Actions | `cicd_avg_run_duration_seconds`, `cicd_last_run_duration_seconds`, `cicd_job_duration_seconds` |
| Resultados de las pruebas automatizadas | Anotaciones `resultados-pruebas` del pipeline | `cicd_tests{suite,result}` |
| Errores detectados durante la integración | Jobs fallidos | `cicd_job_failures_total`, `cicd_last_failure_timestamp_seconds` |
| Calidad del código | API de SonarQube Cloud | `sonar_measure{metric}`, `sonar_quality_gate_passed` |
| Disponibilidad de la app desplegada | Blackbox + `/metrics` de la app | `probe_success`, `probe_duration_seconds`, `http_requests_total`, `http_request_duration_seconds` |

Además se definen alertas en `monitoring/prometheus/alertas.yml`: app caída, pipeline fallido en `main`, pruebas fallidas, Quality Gate rechazado y tasa de errores 5xx mayor al 5 %.

### 6.2 Token de GitHub para el exporter

1. GitHub → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. *Repository access*: solo `estateelite`. *Permissions*: **Actions: Read-only** (Metadata se agrega solo).
3. Copiar el token (se usa en el siguiente paso; no se sube al repositorio).

### 6.3 Levantar el stack

```powershell
cd monitoring
Copy-Item .env.example .env
notepad .env
```

Completar en `.env`: `APP_HOST` (dominio de Railway sin `https://`), `METRICS_TOKEN` (el mismo de Railway), `GITHUB_REPOSITORY` (`usuario/estateelite`), `GITHUB_TOKEN`, `SONAR_PROJECT_KEY` y `GRAFANA_ADMIN_PASSWORD`.

```powershell
docker compose up -d
```

| Herramienta | URL |
|---|---|
| Grafana | <http://localhost:3000> (usuario `admin`, contraseña de `.env`) |
| Prometheus | <http://localhost:9090> (→ *Status → Targets* para ver el estado de cada fuente) |
| Exporter CI/CD | <http://localhost:9200/metrics> |

El dashboard **EstateElite · CI/CD y monitoreo** se carga automáticamente (carpeta *EstateElite*). Tiene cuatro secciones: Pipeline CI/CD, Pruebas y errores de integración, Calidad del código y Disponibilidad de la aplicación.

### 6.4 Comprobación

- Prometheus → *Status → Targets*: `estateelite-app`, `disponibilidad` y `cicd` en estado **UP**.
- Prometheus → *Alerts*: las cinco reglas cargadas.
- Grafana: el panel *Exporter conectado* en **Éxito**.

Detener el stack: `docker compose down` (los datos se conservan en volúmenes de Docker).

---

## 7. Fase 5. Pruebas e incidencias controladas

### 7.1 Modificar una funcionalidad

Ejemplo realizado: `formatPrecio` muestra "Precio a consultar" cuando una propiedad no tiene precio válido (antes mostraba `$NaN`). Procedimiento:

```powershell
git checkout develop
git checkout -b feature/precio-a-consultar
# cambios + pruebas
git add .
git commit -m "feat: mostrar Precio a consultar cuando no hay precio"
git push -u origin feature/precio-a-consultar
```

Verificar en **Actions** que el pipeline termina en verde y abrir el pull request hacia `develop`.

### 7.2 Provocar un error controlado

En una rama nueva, cambiar el texto de las rentas en `frontend/src/utils/formato.js`:

```js
return operacion === 'renta' ? `${n} mensuales` : n;   // error introducido a propósito
```

```powershell
git checkout -b feature/error-controlado
git commit -am "test: error controlado en formatPrecio"
git push -u origin feature/error-controlado
```

Resultado esperado:

- El job **Pruebas y build frontend** falla en *Ejecutar pruebas*; el resumen lista la prueba `agrega "/ mes" a las rentas`.
- En Grafana: *Pruebas fallidas* > 0, *Jobs fallidos* aumenta para el job del frontend, la tabla de historial muestra la ejecución en rojo y *Última falla del pipeline* se actualiza.
- En Prometheus → *Alerts*: `PruebasFallidas` pasa a *Firing*.

### 7.3 Corregir y comprobar

```powershell
git revert --no-edit HEAD
git push
```

El pipeline vuelve a verde, *Pruebas fallidas* regresa a 0 y la alerta se resuelve.

### 7.4 Otros errores controlados sugeridos

| Error | Cómo provocarlo | Cómo se detecta |
|---|---|---|
| Prueba del backend fallida | Cambiar el mensaje `'Token requerido'` en `backend/middleware/auth.js` | Job *Pruebas backend* en rojo |
| Error de compilación | Importar un archivo inexistente en un componente React | Paso *Compilar aplicación* en rojo |
| App caída en producción | Poner un `MYSQL_URL` incorrecto en Railway | `/api/health` responde 503; Railway rechaza el despliegue; alerta `AplicacionCaida` |
| Calidad | Agregar código duplicado o variables sin usar | SonarQube aumenta code smells/duplicación |

### 7.5 Registro de incidencias

El registro de la práctica realizada está en [registro-incidencias.md](registro-incidencias.md). Plantilla para incidencias nuevas:

| # | Fecha | Rama / ejecución | Error | Detectado con | Causa | Solución | Resultado |
|---|---|---|---|---|---|---|---|
| 1 | | | | | | | |

---

## 8. Operación diaria y solución de problemas

| Problema | Causa probable | Solución |
|---|---|---|
| El job de SonarQube muestra "Falta el secreto SONAR_TOKEN" | No se creó el secreto | Ver 4.3, paso 6 |
| SonarQube: "You are running CI analysis while Automatic Analysis is enabled" | Análisis automático activo | Desactivarlo (4.3, paso 4) |
| Railway no despliega | Pipeline en rojo con *Wait for CI* | Revisar Actions y corregir |
| Railway: *Healthcheck failed* | La app no conecta con MySQL | Revisar `MYSQL_URL` y logs del despliegue |
| `/metrics` responde 401 | Token distinto entre Railway y `monitoring/.env` | Igualar `METRICS_TOKEN` |
| Target `cicd` DOWN o panel *Exporter conectado* en Falló | Token de GitHub inválido o límite de la API | `docker logs ee-cicd-exporter` y revisar el token |
| CORS: "Origen no permitido" | `FRONTEND_URL` no coincide con el dominio | Corregir la variable en Railway |
| Las imágenes desaparecen tras desplegar | No hay volumen | Crear el volumen (5.3) |

Comandos útiles:

```powershell
docker compose -f monitoring/docker-compose.yml ps
docker logs ee-cicd-exporter
docker logs ee-prometheus
railway logs
```
