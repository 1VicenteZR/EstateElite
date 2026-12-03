// Exporter de métricas del proceso CI/CD para Prometheus.
// Consulta la API de GitHub Actions (ejecuciones, jobs, anotaciones de pruebas)
// y la API de SonarQube Cloud (calidad del código). Sin dependencias externas.
const http = require('http');

const REPO = process.env.GITHUB_REPOSITORY;          // "usuario/estateelite"
const GH_TOKEN = process.env.GITHUB_TOKEN || '';      // token personal de solo lectura
const SONAR_KEY = process.env.SONAR_PROJECT_KEY || '';
const SONAR_URL = process.env.SONAR_URL || 'https://sonarcloud.io';
const SONAR_TOKEN = process.env.SONAR_TOKEN || '';
const PORT = Number(process.env.PORT || 9200);
// Sin token, la API de GitHub permite 60 consultas por hora: se consulta cada 2 minutos.
const INTERVALO = Number(process.env.INTERVALO_SEGUNDOS || (GH_TOKEN ? 60 : 120)) * 1000;
const RUNS = Number(process.env.RUNS_ANALIZADAS || 30);

const SONAR_METRICAS = [
  'bugs', 'vulnerabilities', 'code_smells', 'coverage', 'duplicated_lines_density',
  'ncloc', 'security_hotspots', 'reliability_rating', 'security_rating', 'sqale_rating',
];

let lineas = ['# exporter iniciando'];
const cacheJobs = new Map();         // run_id -> jobs (solo ejecuciones terminadas)
const cacheAnotaciones = new Map();  // job_id -> anotaciones

const gh = async (ruta) => {
  const res = await fetch(`https://api.github.com${ruta}`, {
    headers: {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'estateelite-cicd-exporter',
      ...(GH_TOKEN ? { Authorization: `Bearer ${GH_TOKEN}` } : {}),
    },
  });
  if (!res.ok) throw new Error(`GitHub ${ruta} -> HTTP ${res.status}`);
  return res.json();
};

const sonar = async (ruta) => {
  const res = await fetch(`${SONAR_URL}${ruta}`, {
    headers: SONAR_TOKEN ? { Authorization: `Bearer ${SONAR_TOKEN}` } : {},
  });
  if (!res.ok) throw new Error(`Sonar ${ruta} -> HTTP ${res.status}`);
  return res.json();
};

const esc = (v) => String(v).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, ' ');
const etiquetas = (obj) => {
  const partes = Object.entries(obj).map(([k, v]) => `${k}="${esc(v)}"`);
  return partes.length ? `{${partes.join(',')}}` : '';
};
const segundos = (a, b) => Math.max(0, (new Date(b) - new Date(a)) / 1000);

class Salida {
  constructor() { this.out = []; this.declaradas = new Set(); }
  metrica(nombre, ayuda, valor, labels = {}) {
    if (!this.declaradas.has(nombre)) {
      this.out.push(`# HELP ${nombre} ${ayuda}`, `# TYPE ${nombre} gauge`);
      this.declaradas.add(nombre);
    }
    this.out.push(`${nombre}${etiquetas(labels)} ${valor}`);
  }
}

const jobsDe = async (run) => {
  if (cacheJobs.has(run.id)) return cacheJobs.get(run.id);
  const { jobs } = await gh(`/repos/${REPO}/actions/runs/${run.id}/jobs?per_page=50`);
  if (run.status === 'completed') cacheJobs.set(run.id, jobs);
  return jobs;
};

const anotacionesDe = async (job) => {
  if (cacheAnotaciones.has(job.id)) return cacheAnotaciones.get(job.id);
  const anot = await gh(`/repos/${REPO}/check-runs/${job.id}/annotations?per_page=50`);
  if (job.status === 'completed') cacheAnotaciones.set(job.id, anot);
  return anot;
};

const recolectarGithub = async (s) => {
  const { workflow_runs: runs } = await gh(`/repos/${REPO}/actions/runs?per_page=${RUNS}`);
  const terminadas = runs.filter((r) => r.status === 'completed');

  s.metrica('cicd_runs_in_progress', 'Ejecuciones del pipeline en curso o en cola',
    runs.filter((r) => r.status !== 'completed').length);

  // Conteo por resultado
  const porResultado = {};
  for (const r of terminadas) porResultado[r.conclusion] = (porResultado[r.conclusion] || 0) + 1;
  for (const c of ['success', 'failure', 'cancelled', 'skipped', 'timed_out']) {
    s.metrica('cicd_runs_total', `Ejecuciones terminadas por resultado (últimas ${RUNS})`, porResultado[c] || 0, { conclusion: c });
  }
  const exitosas = porResultado.success || 0;
  const consideradas = terminadas.filter((r) => r.conclusion !== 'cancelled' && r.conclusion !== 'skipped').length;
  s.metrica('cicd_success_ratio', 'Proporción de ejecuciones exitosas', consideradas ? exitosas / consideradas : 0);

  // Duraciones
  const duraciones = terminadas.map((r) => segundos(r.run_started_at, r.updated_at));
  s.metrica('cicd_avg_run_duration_seconds', 'Duración promedio de las ejecuciones del pipeline',
    duraciones.length ? duraciones.reduce((a, b) => a + b, 0) / duraciones.length : 0);

  // Historial (tabla en Grafana)
  for (const r of terminadas.slice(0, 15)) {
    s.metrica('cicd_run_duration_seconds', 'Duración de cada ejecución reciente', segundos(r.run_started_at, r.updated_at), {
      run: r.run_number, branch: r.head_branch, conclusion: r.conclusion, event: r.event,
      commit: (r.head_commit?.message || '').split('\n')[0].slice(0, 60),
    });
  }

  // Última ejecución por rama
  const ramas = [...new Set(terminadas.map((r) => r.head_branch))];
  for (const rama of ramas) {
    const ultima = terminadas.find((r) => r.head_branch === rama);
    s.metrica('cicd_last_run_success', 'Resultado de la última ejecución por rama (1 = éxito)',
      ultima.conclusion === 'success' ? 1 : 0, { branch: rama });
    s.metrica('cicd_last_run_duration_seconds', 'Duración de la última ejecución por rama',
      segundos(ultima.run_started_at, ultima.updated_at), { branch: rama });
    s.metrica('cicd_last_run_timestamp_seconds', 'Momento de la última ejecución por rama',
      Math.round(new Date(ultima.updated_at) / 1000), { branch: rama });
  }

  // Jobs: errores detectados y duración por job
  const fallosPorJob = {};
  let pruebasPublicadas = false;
  for (const [i, run] of terminadas.entries()) {
    const jobs = await jobsDe(run);
    let pruebasEnEstaEjecucion = false;
    for (const job of jobs) {
      if (job.conclusion === 'failure') fallosPorJob[job.name] = (fallosPorJob[job.name] || 0) + 1;
      if (i === 0) {
        s.metrica('cicd_job_duration_seconds', 'Duración de cada job en la última ejecución',
          job.completed_at ? segundos(job.started_at, job.completed_at) : 0, { pipeline_job: job.name });
        s.metrica('cicd_job_success', 'Resultado de cada job en la última ejecución (1 = éxito)',
          job.conclusion === 'success' ? 1 : 0, { pipeline_job: job.name, conclusion: job.conclusion || 'n/a' });
      }
      // Resultados de pruebas de la ejecución más reciente que los publicó
      if (!pruebasPublicadas && i < 5) {
        const anot = await anotacionesDe(job);
        for (const a of anot) {
          if (a.title !== 'resultados-pruebas') continue;
          const m = /suite=(\S+) passed=(\d+) failed=(\d+) total=(\d+)/.exec(a.message);
          if (!m) continue;
          for (const [res, val] of [['passed', m[2]], ['failed', m[3]], ['total', m[4]]]) {
            s.metrica('cicd_tests', 'Pruebas automatizadas de la última ejecución con resultados',
              Number(val), { suite: m[1], result: res, run: run.run_number });
          }
          pruebasEnEstaEjecucion = true;
        }
      }
    }
    // Se toman las pruebas de todos los jobs (backend y frontend) de la ejecución más reciente que las publicó
    if (pruebasEnEstaEjecucion) pruebasPublicadas = true;
  }
  for (const [job, n] of Object.entries(fallosPorJob)) {
    s.metrica('cicd_job_failures_total', `Jobs fallidos en las últimas ${RUNS} ejecuciones`, n, { pipeline_job: job });
  }
  const ultimaFalla = terminadas.find((r) => r.conclusion === 'failure');
  s.metrica('cicd_last_failure_timestamp_seconds', 'Momento de la última ejecución fallida',
    ultimaFalla ? Math.round(new Date(ultimaFalla.updated_at) / 1000) : 0);
};

const recolectarSonar = async (s) => {
  const { component } = await sonar(`/api/measures/component?component=${encodeURIComponent(SONAR_KEY)}&metricKeys=${SONAR_METRICAS.join(',')}`);
  for (const m of component.measures) {
    s.metrica('sonar_measure', 'Métricas de calidad de SonarQube', Number(m.value), { metric: m.metric });
  }
  const { projectStatus } = await sonar(`/api/qualitygates/project_status?projectKey=${encodeURIComponent(SONAR_KEY)}`);
  s.metrica('sonar_quality_gate_passed', 'Quality Gate de SonarQube (1 = aprobado)', projectStatus.status === 'OK' ? 1 : 0);
};

const recolectar = async () => {
  const s = new Salida();
  for (const [fuente, fn, activa] of [['github', recolectarGithub, !!REPO], ['sonar', recolectarSonar, !!SONAR_KEY]]) {
    if (!activa) continue;
    try {
      await fn(s);
      s.metrica('cicd_exporter_up', 'La última consulta a la fuente fue exitosa', 1, { source: fuente });
    } catch (e) {
      console.error(`[${new Date().toISOString()}] ${fuente}: ${e.message}`);
      s.metrica('cicd_exporter_up', 'La última consulta a la fuente fue exitosa', 0, { source: fuente });
    }
  }
  lineas = s.out;
};

http.createServer((req, res) => {
  if (req.url === '/metrics') {
    res.writeHead(200, { 'Content-Type': 'text/plain; version=0.0.4' });
    return res.end(lineas.join('\n') + '\n');
  }
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('EstateElite CI/CD exporter: ver /metrics\n');
}).listen(PORT, () => console.log(`Exporter CI/CD escuchando en :${PORT} (repo ${REPO || 'sin configurar'})`));

recolectar();
setInterval(recolectar, INTERVALO);
