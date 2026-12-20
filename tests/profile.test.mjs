import test from 'node:test'
import assert from 'node:assert/strict'
import { profile, session } from '../src/profile.mjs'

test('activación v1 y separación de identidades', () => {
  const p = { schema: 1, company: 'norte', modules: ['orden'] }
  assert.deepEqual(profile(p), { company: 'norte', enabled: true })
  assert.equal(profile({ ...p, modules: [] }).enabled, false)
  for (const bad of [
    null,
    { ...p, schema: 2 },
    { ...p, extra: true },
    { ...p, company: 'otra' },
    { ...p, modules: ['orden', 'orden'] },
    { ...p, modules: ['otro'] },
    { ...p, modules: 'orden' },
  ])
    assert.throws(() => profile(bad))
  for (const pair of [
    ['este', 'ventas'],
    ['norte', 'admin'],
    ['otra', 'tecnico'],
    ['norte'],
    ['sur', 'ventas', 'extra'],
    ['norte', 'constructor'],
  ])
    assert.throws(() => session(pair))
  const n = session(['norte', 'tecnico'])
  assert.ok(Object.isFrozen(n))
  assert.notEqual(n.id, session(['sur', 'tecnico']).id)
  assert.equal(session(['sur', 'coordinacion']).role, 'all')
  assert.equal(session(['sur', 'ventas']).role, 'none')
})
