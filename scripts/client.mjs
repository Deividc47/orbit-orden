import { z } from 'zod'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { fileURLToPath } from 'node:url'
import { isDeepStrictEqual } from 'node:util'
import { tool } from '../src/tool.mjs'
export async function connect(args) {
  const client = new Client({ name: 'orbit-prueba', version: '0.1.0' })
  const transport = new StdioClientTransport({
    command: process.execPath,
    stderr: 'pipe',
    args: [fileURLToPath(new URL('../server.mjs', import.meta.url)), ...args],
  })
  let diagnostic = '',
    failed = false
  transport.stderr.on('data', (chunk) => {
    if (diagnostic.length < 64) diagnostic += chunk.toString().slice(0, 64)
  })
  client.onerror = () => {
    failed = true
  }
  const opts = { timeout: 5000 }
  async function close() {
    await client.close()
    if (diagnostic === 'Inicio no disponible\n') throw Error('Inicio incompleto')
    if (diagnostic) throw Object.assign(Error('Diagnóstico inesperado'), { privacy: true })
    if (failed) throw Error('Error de transporte')
  }
  try {
    await client.connect(transport, opts)
    const list = await client.listTools({}, opts)
    if (!isDeepStrictEqual(list, { tools: [tool] })) throw Error('Catálogo inesperado')
    return {
      ask: (args, meta = {}, name = 'consultar_orden') =>
        client.callTool({ name, arguments: args, _meta: meta }, z.unknown(), opts),
      close,
    }
  } catch (e) {
    await close()
    throw e
  }
}
