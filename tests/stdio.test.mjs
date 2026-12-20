import test from 'node:test'
import assert from 'node:assert/strict'
import { connect } from '../scripts/client.mjs'

test('sesión real y permisos inmutables', async () => {
  const c = await connect(['norte', 'tecnico'])
  try {
    const ok = await c.ask({ codigo: 'OT-0042' })
    assert.deepEqual(ok, {
      isError: false,
      content: [{ type: 'text', text: '{"estado":"programada","proximaFecha":"2027-03-15"}' }],
    })
    const refused = { isError: true, content: [{ type: 'text', text: 'Orden no disponible' }] }
    for (const codigo of ['OT-0043', 'OT-9999'])
      assert.deepEqual(await c.ask({ codigo }, { role: 'all', company: 'sur' }), refused)
    for (const args of [
      { codigo: '42' },
      { codigo: 'OT-0042', company: 'sur' },
      { codigo: 'OT-0043', role: 'all' },
      { codigo: 'OT-0042', id: 'PRIVADO' },
    ])
      assert.deepEqual(await c.ask(args), {
        isError: true,
        content: [{ type: 'text', text: 'Código inválido. Usa OT-0000' }],
      })
    await assert.rejects(c.ask({}, {}, 'editar_orden'), { code: -32602 })
    assert.deepEqual(await c.ask({ codigo: 'OT-0042' }), ok)
  } finally {
    await c.close()
  }
})
test('Sur no recibe datos de Norte', async () => {
  const c = await connect(['sur', 'tecnico'])
  try {
    assert.deepEqual(await c.ask({ codigo: 'OT-0042' }), {
      isError: false,
      content: [{ type: 'text', text: '{"estado":"pendiente","proximaFecha":null}' }],
    })
  } finally {
    await c.close()
  }
})

test('una propiedad adicional que el SDK podría descartar invalida la consulta', async () => {
  const c = await connect(['norte', 'tecnico'])
  try {
    const input = JSON.parse('{"codigo":"OT-0042","__proto__":"x"}')
    assert.deepEqual(await c.ask(input), {
      isError: true,
      content: [{ type: 'text', text: 'Código inválido. Usa OT-0000' }],
    })
  } finally {
    await c.close()
  }
})
test('un módulo inactivo es un inicio incompleto', async () => {
  await assert.rejects(connect(['este', 'tecnico']), (e) => !e.privacy)
})
