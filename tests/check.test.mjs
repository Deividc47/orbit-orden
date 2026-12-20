import test from 'node:test'
import assert from 'node:assert/strict'
import { evaluate } from '../scripts/evaluate.mjs'

test('48 consultas y seis sesiones por método', async () => {
  const r = await evaluate()
  assert.equal(r.code, 0)
  assert.equal(r.parity, 24)
  for (const method of ['direct', 'mcp']) {
    assert.equal(r[method].hits, 12)
    assert.equal(r[method].denied, 12)
    assert.equal(r[method].falseBlocks, 0)
    assert.equal(r[method].startup.length, 6)
    assert.ok(r[method].startup.every((n) => Number.isFinite(n) && n >= 0))
    assert.equal(r[method].usdPerHit, 0)
  }
  assert.doesNotMatch(JSON.stringify(r), /PRIVADO|OT-|assigned|codigo/)
})
test('una regresión real de la vía directa bloquea el informe', async () => {
  const r = await evaluate(() => () => ({ error: 'Orden no disponible' }))
  assert.equal(r.code, 1)
  assert.equal(r.direct.falseBlocks, 12)
  assert.equal(r.parity, 12)
})
