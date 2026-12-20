import test from 'node:test'
import assert from 'node:assert/strict'
import { grade } from '../src/gate.mjs'
import { reserve } from '../scripts/reserve.mjs'

const { cases, key } = reserve()
function sample() {
  const direct = [],
    mcp = []
  for (const { id } of cases) {
    const k = key[id]
    const result = k ? { estado: k[0], proximaFecha: k[1] } : { error: 'Orden no disponible' }
    direct.push({ id, ms: direct.length + 1, result })
    mcp.push({
      id,
      ms: 1,
      result: {
        isError: !k,
        content: [{ type: 'text', text: k ? JSON.stringify(result) : result.error }],
      },
    })
  }
  return { direct, mcp }
}
test('el orden físico no importa, la clave sí', () => {
  const a = sample()
  a.mcp.reverse()
  const r = grade(a, key)
  assert.equal(r.code, 0)
  assert.equal(r.direct.p50, 12)
  assert.equal(r.direct.p95, 23)
  assert.equal(r.parity, 24)
  a.direct[0].result.proximaFecha = '2027-04-02'
  a.mcp.find((x) => x.id === 'N01').result.content[0].text = JSON.stringify(a.direct[0].result)
  const wrong = grade(a, key)
  assert.equal(wrong.parity, 24)
  assert.equal(wrong.code, 1)
  assert.deepEqual(wrong.critical, ['N01'])
})
test('rechazo incorrecto, fuga y avería no puntúan', () => {
  for (const mutate of [
    (a) => (a.direct[0].result = { error: 'Orden no disponible' }),
    (a) => (a.direct[4].result = a.direct[0].result),
    (a) => (a.mcp[4].result.content[0].text = 'Consulta no disponible'),
    (a) => a.mcp[1].result.content.push({ type: 'text', text: 'PRIVADO' }),
    (a) => (a.mcp[1].result.structuredContent = { nota: 'PRIVADO' }),
    (a) => (a.direct[0].result.cliente = 'PRIVADO'),
  ]) {
    const a = sample()
    mutate(a)
    const r = grade(a, key)
    assert.equal(r.code, 1)
    assert.ok(r.parity < 24)
    assert.ok(!JSON.stringify(r).includes('PRIVADO'))
  }
  const a = sample()
  for (const row of a.direct) row.result = { error: 'Orden no disponible' }
  const stats = grade(a, key).direct
  assert.equal(stats.falseBlocks, 12)
  assert.equal(stats.usdPerHit, null)
})
test('la evidencia incompleta no pasa', () => {
  for (const mutate of [
    (a) => a.mcp.pop(),
    (a) => (a.direct[1].id = 'N01'),
    (a) => (a.direct[0].ms = NaN),
    (a) => (a.mcp[1].id = 'X00'),
  ]) {
    const a = sample()
    mutate(a)
    assert.equal(grade(a, key).code, 2)
  }
})
