# Registro de pruebas e incidencias — Fase 5

Fecha: 3 de diciembre de 2026 (hora del centro de México, CST).
Repositorio: <https://github.com/1VicenteZR/EstateElite> · Producción: <https://estateelite-production.up.railway.app>

## 1. Modificación de una funcionalidad

| Campo | Detalle |
|---|---|
| Funcionalidad | Formato de precios (`frontend/src/utils/formato.js`) |
| Problema previo | Una propiedad sin precio válido se mostraba como `$NaN` o `$0.00` en tarjetas, detalle, favoritos, comparador y paneles |
| Cambio | `formatPrecio` muestra **"Precio a consultar"** cuando el precio es nulo, vacío, no numérico, cero o negativo |
| Pruebas agregadas | 7 casos nuevos en `formato.test.js` (el frontend pasó de 6 a 13 pruebas) |
| Flujo de ramas | `feature/precio-a-consultar` → `develop` → `main` |

| Ejecución | Rama | Resultado | Duración |
|---|---|---|---|
| [#8](https://github.com/1VicenteZR/EstateElite/actions/runs/47166489872) | `feature/precio-a-consultar` | ✅ Éxito | 166 s |
| #9 | `develop` (merge) | ✅ Éxito | 146 s |
| [#10](https://github.com/1VicenteZR/EstateElite/actions/runs/47167111196) | `main` (merge) | ✅ Éxito → Railway desplegó `d87a295` | 176 s |

## 2. Error controlado y su detección

**Error introducido** (commit `c7d980f`, 11:55:14): en `formatPrecio` se cambió el sufijo de las rentas de `/ mes` a `mensuales`. El cambio compila sin problemas, pero altera lo que ve el usuario.

| Hora | Herramienta | Qué detectó |
|---|---|---|
| 11:55:14 | Git / GitHub | Push del commit con el error a `main` |
| 11:57:39 | GitHub Actions — [ejecución #11](https://github.com/1VicenteZR/EstateElite/actions/runs/47167890702) | Job **Pruebas y build frontend** falló en el paso *Ejecutar pruebas*: `suite=frontend passed=12 failed=1 total=13`. La prueba fallida fue *agrega "/ mes" a las rentas*. El job de verificación de producción se omitió. |
| 11:57:39 en adelante | Railway (Wait for CI) | **No desplegó** la versión con error: `/api/health` siguió respondiendo `"commit":"d87a295"` (la versión sana). |
| 11:58:35 | Prometheus — alertas | `PipelineFallido` y `PruebasFallidas` pasaron a **firing**. |
| 11:58:35 | Grafana | *Último pipeline en main* = **Falló**; *Pruebas fallidas* = 1; *Jobs fallidos* = 1 (Pruebas y build frontend); *Tasa de éxito* bajó a 90.9 %; *Última falla del pipeline* registró la hora; el historial muestra la ejecución #11 en rojo. |
| 11:58:35 | SonarQube Cloud + Prometheus | Se activó también `QualityGateRechazado` (ver incidencia 2 de la tabla siguiente). |
| — | Blackbox (disponibilidad) | La app siguió **en línea** todo el tiempo (`probe_success = 1`), porque el error nunca llegó a producción. |

## 3. Incidencias identificadas y soluciones

| # | Error | Detectado con | Causa | Solución aplicada | Resultado |
|---|---|---|---|---|---|
| 1 | Prueba de frontend fallida: rentas mostradas como "mensuales" | GitHub Actions (job *Pruebas y build frontend*), alerta `PruebasFallidas`, panel *Pruebas fallidas* | Error introducido a propósito en `formatPrecio` | `git revert` del commit `c7d980f` (commit `f5f08b9`) | 13/13 pruebas aprobadas |
| 2 | Quality Gate de SonarQube rechazado: cobertura de código nuevo 37.5 % (mínimo 80 %) | SonarQube Cloud, alerta `QualityGateRechazado`, panel *Quality Gate* | El pipeline solo enviaba a SonarQube la cobertura del backend; la del frontend (donde estaba el código nuevo) no se medía | Se agregó `@vitest/coverage-v8`; el job del frontend publica `lcov.info` y el análisis de calidad usa ambos reportes | Quality Gate **aprobado**, cobertura del código nuevo **100 %** |
| 3 | Aviso de seguridad: `sonarqube-scan-action@v5` sin soporte y con una vulnerabilidad | Anotación de GitHub Actions en el job de calidad | Versión antigua de la acción | Actualización a `sonarqube-scan-action@v6` | Sin aviso de vulnerabilidad |
| 4 | El exporter de monitoreo solo reportaba las pruebas del frontend | Revisión de las métricas en Prometheus | Lógica que dejaba de leer anotaciones tras el primer job con resultados | Se leen las anotaciones de todos los jobs de la ejecución (commit `7b9575a`) | Backend (23) y frontend (13) visibles |

## 4. Corrección y verificación

| Hora | Evento |
|---|---|
| 12:00:42 | Push de la reversión (`f5f08b9`) y de la corrección de cobertura (`c2b3a77`) a `main` |
| ~12:03 | [Ejecución #12](https://github.com/1VicenteZR/EstateElite/actions/runs/47168916843): los 4 jobs en verde (148 s) |
| 12:04:11 | Railway desplegó `c2b3a77`: `/api/health` → `{"status":"ok","commit":"c2b3a77","database":"ok"}` |
| 12:04 | SonarQube Cloud: Quality Gate **OK**, cobertura del código nuevo 100 % |
| 12:05:19 | Prometheus: todas las alertas resueltas. Grafana: *Último pipeline en main* = Éxito, 36 pruebas aprobadas y 0 fallidas |

**Tiempo total del incidente:** detección en ~2.5 min (fin del pipeline), alerta en ~3.5 min, corrección desplegada ~9 min después del error. Producción nunca recibió la versión defectuosa.

## 5. Conclusión de la fase

- El pipeline detectó la regresión antes del despliegue y la opción **Wait for CI** de Railway impidió que llegara a producción.
- El monitoreo (Prometheus + Grafana + alertas) reflejó el fallo y su resolución en menos de un minuto tras cada ejecución.
- La prueba también reveló un hueco real del proceso (la cobertura del frontend no se medía en SonarQube), que se corrigió.
