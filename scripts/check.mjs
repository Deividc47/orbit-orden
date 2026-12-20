import { mkdirSync, writeFileSync, renameSync, rmSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { Worker } from 'node:worker_threads'
import { once } from 'node:events'

// El proceso que publica resultados solo recibe un resumen por el canal privado.
// No reenviar diagnósticos ni salidas inesperadas de ninguna de las dos vías.
async function evaluateIsolated() {
  const worker = new Worker(new URL('./measure.mjs', import.meta.url), { stdout: true, stderr: true })
  let report,
    unexpected = false
  worker.stdout.on('data', () => {
    unexpected = true
  })
  worker.stderr.on('data', () => {
    unexpected = true
  })
  worker.once('message', (message) => {
    report = message
  })
  const [status] = await once(worker, 'exit')
  if (unexpected || report?.privacy)
    throw Object.assign(Error('Diagnóstico inesperado'), { privacy: true })
  if (status !== 0 || !report) throw Error('Ejecución incompleta')
  return report
}

const dest = 'runs/orden.json'
try {
  mkdirSync('runs', { recursive: true })
  rmSync(dest, { force: true })
  const commit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
  const report = await evaluateIsolated()
  if (report.code === 2) throw Error('Evidencia incompleta')
  const summary = {
    commit,
    node: process.version,
    os: process.platform,
    arch: process.arch,
    sdk: '1.32.1',
    unit: 'ms',
    ...report,
  }
  const json = JSON.stringify(summary, null, 2)
  writeFileSync(dest + '.tmp', json + '\n')
  renameSync(dest + '.tmp', dest)
  console.log(json)
  process.exitCode = report.code
} catch (e) {
  console.error(e.privacy ? 'Canal de diagnóstico inesperado' : 'No se pudo completar la evaluación')
  process.exitCode = e.privacy ? 1 : 2
}
