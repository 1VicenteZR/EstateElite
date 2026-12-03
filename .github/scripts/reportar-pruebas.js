// Lee el JSON de resultados (formato Jest/Vitest) y lo publica en el pipeline:
//  - una anotación "resultados-pruebas" que el exporter de monitoreo lee por la API de GitHub
//  - una tabla en el resumen del job
const fs = require('fs');

const [archivo, suite] = process.argv.slice(2);
if (!fs.existsSync(archivo)) {
  console.log(`::warning title=resultados-pruebas::suite=${suite} sin archivo de resultados (las pruebas no llegaron a ejecutarse)`);
  process.exit(0);
}

const r = JSON.parse(fs.readFileSync(archivo, 'utf8'));
const passed = r.numPassedTests;
const failed = r.numFailedTests;
const total = r.numTotalTests;
const nivel = failed > 0 ? 'error' : 'notice';
console.log(`::${nivel} title=resultados-pruebas::suite=${suite} passed=${passed} failed=${failed} total=${total}`);

const fallidas = (r.testResults || [])
  .flatMap((s) => (s.assertionResults || []).filter((a) => a.status === 'failed').map((a) => `- ${a.fullName}`));

if (process.env.GITHUB_STEP_SUMMARY) {
  const md = [
    `### Pruebas ${suite}`,
    '',
    '| Total | Aprobadas | Fallidas |',
    '|---|---|---|',
    `| ${total} | ${passed} | ${failed} |`,
    '',
    ...(fallidas.length ? ['**Pruebas fallidas:**', ...fallidas, ''] : []),
  ].join('\n');
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + '\n');
}
