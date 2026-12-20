import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync as read } from 'node:fs'
import { reserve } from '../scripts/reserve.mjs'
test('reserva completa e íntegra', () => {
  const { cases, key } = reserve()
  assert.equal(cases.length, 24)
  assert.equal(Object.keys(key).length, 24)
  for (const company of ['norte', 'sur']) {
    for (const [user, yes, no] of [
      ['coordinacion', 4, 2],
      ['tecnico', 2, 2],
      ['ventas', 0, 2],
    ]) {
      const group = cases.filter((c) => c.company === company && c.user === user)
      assert.equal(group.filter((c) => key[c.id] !== null).length, yes)
      assert.equal(group.filter((c) => key[c.id] === null).length, no)
    }
  }
  assert.throws(() => reserve((f) => read(f, 'utf8') + (f.endsWith('.json') ? ' ' : '')))
})
