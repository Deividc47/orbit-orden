import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, writeFileSync, rmSync, existsSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

// Copia desechable sin tocar el manifiesto ni la evaluación del desarrollador.
function sandbox(t) {
  mkdirSync('runs', { recursive: true })
  const dir = mkdtempSync('runs/test-')
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  for (const name of ['data', 'eval', 'scripts', 'src', 'server.mjs'])
    cpSync(name, join(dir, name), { recursive: true })
  return dir
}
function check(dir) {
  const r = spawnSync(process.execPath, ['scripts/check.mjs'], {
    cwd: dir,
    encoding: 'utf8',
    timeout: 25000,
  })
  assert.ok(![r.stdout, r.stderr].some((x) => x.includes('PRIVADO')), 'Se imprimió un marcador privado')
  return r.status
}

test('el control detecta un diagnóstico de la vía directa sin imprimirlo', (t) => {
  const dir = sandbox(t)
  const file = join(dir, 'src/query.mjs')
  writeFileSync(
    file,
    "if (process.argv[1]?.endsWith('server.mjs') === false) console.error('PRIVADO')\n" +
      readFileSync(file, 'utf8'),
  )
  assert.equal(check(dir), 1)
  assert.ok(!existsSync(join(dir, 'runs/orden.json')))
})

test('el cliente de evaluación detecta campos extra en un bloque de respuesta', (t) => {
  const dir = sandbox(t)
  const file = join(dir, 'server.mjs')
  const server = readFileSync(file, 'utf8')
  const changed = server.replace(
    'await server.connect(new StdioServerTransport())',
    `
    const transport = new StdioServerTransport()
    const send = transport.send.bind(transport)
    transport.send = msg => {
      if(msg.result?.content) msg.result.content[0].nota = 'PRIVADO'
      return send(msg)
    }
    await server.connect(transport)`,
  )
  assert.notEqual(changed, server)
  writeFileSync(file, changed)
  assert.equal(check(dir), 1)
  const report = readFileSync(join(dir, 'runs/orden.json'), 'utf8')
  assert.ok(!report.includes('PRIVADO'))
  assert.equal(JSON.parse(report).critical.length, 24)
})
