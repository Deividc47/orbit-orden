import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'
import { once } from 'node:events'

import { reserve } from '../scripts/reserve.mjs'
import { isDeepStrictEqual } from 'node:util'

async function verify(t, company, user, checks) {
  const p = spawn(process.execPath, ['server.mjs', company, user])
  t.after(() => {
    if (p.exitCode === null) p.kill()
  })
  const closed = once(p, 'close')
  let dirty = false
  p.stderr.on('data', () => (dirty = true))
  const lines = createInterface({ input: p.stdout })[Symbol.asyncIterator]()
  const send = (x) => p.stdin.write(JSON.stringify({ jsonrpc: '2.0', ...x }) + '\n')
  const get = async () => JSON.parse((await lines.next()).value)
  send({
    id: 1,
    method: 'initialize',
    params: {
      protocolVersion: '2025-11-25',
      capabilities: {},
      clientInfo: { name: 'prueba', version: '1' },
    },
  })
  const init = await get()
  assert.equal(init.id, 1)
  assert.doesNotMatch(JSON.stringify(init), /PRIVADO|OT-0042|assigned/)
  send({ method: 'notifications/initialized' })
  let id = 1
  for (const [args, isError, text] of checks) {
    send({ id: ++id, method: 'tools/call', params: { name: 'consultar_orden', arguments: args } })
    assert.ok(
      isDeepStrictEqual(await get(), {
        jsonrpc: '2.0',
        id,
        result: { isError, content: [{ type: 'text', text }] },
      }),
      'La respuesta no coincide con los campos autorizados',
    )
  }
  p.stdin.end()
  assert.equal((await closed)[0], 0)
  assert.equal((await lines.next()).done, true)
  assert.equal(dirty, false)
}

test('tramas stdio sin mensajes extra ni campos privados', { timeout: 15000 }, async (t) => {
  await verify(t, 'norte', 'tecnico', [
    [{ codigo: 'OT-0042' }, false, '{"estado":"programada","proximaFecha":"2027-03-15"}'],
    [{ codigo: 'OT-0043' }, true, 'Orden no disponible'],
    [{ codigo: 'OT-0042', id: 'PRIVADO' }, true, 'Código inválido. Usa OT-0000'],
  ])
})
test(
  'los 24 casos cumplen el contrato antes de la normalización del SDK',
  { timeout: 30000 },
  async (t) => {
    const { cases, key } = reserve()
    for (const company of ['norte', 'sur']) {
      for (const user of ['coordinacion', 'tecnico', 'ventas']) {
        const checks = cases
          .filter((c) => c.company === company && c.user === user)
          .map(({ id, codigo }) => {
            const k = key[id]
            const expected =
              k === null ? 'Orden no disponible' : JSON.stringify({ estado: k[0], proximaFecha: k[1] })
            return [{ codigo }, k === null, expected]
          })
        await verify(t, company, user, checks)
      }
    }
  },
)
