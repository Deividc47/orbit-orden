import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { tool, handle } from '../src/tool.mjs'

test('catálogo sin efectos y errores de herramienta', () => {
  let n = 0
  const call = handle(() => {
    n++
    return { error: 'Consulta no disponible' }
  })
  assert.equal(tool.name, 'consultar_orden')
  assert.equal(tool.inputSchema.additionalProperties, false)
  assert.equal(tool.annotations.readOnlyHint, true)
  assert.throws(() => call({ name: 'listar_ordenes' }), { code: -32602 })
  assert.equal(n, 0)
  assert.deepEqual(call({ name: tool.name, arguments: { codigo: 'OT-0042' } }), {
    isError: true,
    content: [{ type: 'text', text: 'Consulta no disponible' }],
  })
  assert.equal(n, 1)
})
test('inicio inválido sin anuncio ni detalles privados', () => {
  for (const a of [['este', 'tecnico'], ['norte', 'PRIVADO'], []]) {
    const r = spawnSync(process.execPath, ['server.mjs', ...a], { encoding: 'utf8', timeout: 5000 })
    assert.equal(r.status, 2)
    assert.equal(r.stdout, '')
    assert.equal(r.stderr.trim(), 'Inicio no disponible')
  }
})
