import test from 'node:test'
import assert from 'node:assert/strict'
import { session } from '../src/profile.mjs'
import { open, lookup } from '../src/query.mjs'

test('misma referencia, dos instalaciones, acceso por asignación', () => {
  const n = open(['norte', 'tecnico'])
  const s = open(['sur', 'tecnico'])
  assert.deepEqual(n({ codigo: 'OT-0042' }), { estado: 'programada', proximaFecha: '2027-03-15' })
  assert.deepEqual(s({ codigo: 'OT-0042' }), { estado: 'pendiente', proximaFecha: null })
  for (const codigo of ['OT-0043', 'OT-9999'])
    assert.deepEqual(n({ codigo }), { error: 'Orden no disponible' })
  assert.deepEqual(open(['norte', 'ventas'])({ codigo: 'OT-0042' }), { error: 'Orden no disponible' })
  assert.deepEqual(open(['norte', 'coordinacion'])({ codigo: 'OT-0043' }), {
    estado: 'cerrada',
    proximaFecha: null,
  })
  assert.throws(() => open(['este', 'tecnico']))
})
test('validar antes de leer y aislar fallos', () => {
  let reads = 0
  const actor = session(['norte', 'tecnico'])
  const run = lookup(actor, () => {
    reads++
    throw Error('PRIVADO')
  })
  for (const x of [
    null,
    {},
    [],
    42,
    { codigo: '42' },
    { codigo: 42 },
    { codigo: 'OT-0042\n' },
    { codigo: 'OT-００４２' },
    { codigo: 'ot-0042' },
    { codigo: ' OT-0042' },
    ...['company', 'rol', 'id', 'filtro', 'consulta'].map((k) => ({ codigo: 'OT-0042', [k]: 'x' })),
  ])
    assert.deepEqual(run(x), { error: 'Código inválido. Usa OT-0000' })
  assert.equal(reads, 0)
  assert.deepEqual(run({ codigo: 'OT-0042' }), { error: 'Consulta no disponible' })
  assert.equal(reads, 1)
  const cross = lookup(actor, (codigo) => ({ codigo, company: 'sur', assigned: actor.id }))
  assert.deepEqual(cross({ codigo: 'OT-0042' }), { error: 'Orden no disponible' })
})
