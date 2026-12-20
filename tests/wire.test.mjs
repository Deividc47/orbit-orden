import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'
import { once } from 'node:events'

test('tramas stdio sin mensajes extra ni campos privados', { timeout: 15000 }, async (t) => {
  const p = spawn(process.execPath, ['server.mjs', 'norte', 'tecnico'])
  t.after(() => {
    if (p.exitCode === null) p.kill()
  })
  const closed = once(p, 'close')
  let err = ''
  p.stderr.on('data', (x) => (err += x))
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
  for (const [args, isError, text] of [
    [{ codigo: 'OT-0042' }, false, '{"estado":"programada","proximaFecha":"2027-03-15"}'],
    [{ codigo: 'OT-0043' }, true, 'Orden no disponible'],
    [{ codigo: 'OT-0042', id: 'PRIVADO' }, true, 'Código inválido. Usa OT-0000'],
  ]) {
    send({ id: ++id, method: 'tools/call', params: { name: 'consultar_orden', arguments: args } })
    assert.deepEqual(await get(), {
      jsonrpc: '2.0',
      id,
      result: { isError, content: [{ type: 'text', text }] },
    })
  }
  p.stdin.end()
  assert.equal((await closed)[0], 0)
  assert.equal((await lines.next()).done, true)
  assert.equal(err, '')
})
