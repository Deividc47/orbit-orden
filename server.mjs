import { Server } from '@modelcontextprotocol/sdk/server/index.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { ListToolsRequestSchema, CallToolRequestSchema } from '@modelcontextprotocol/sdk/types.js'
import { z } from 'zod'
import { open } from './src/query.mjs'
import { tool, handle } from './src/tool.mjs'
try {
  const run = handle(open(process.argv.slice(2)))
  const server = new Server({ name: 'orbit-orden', version: '0.1.0' }, { capabilities: { tools: {} } })
  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: [tool] }))
  // El SDK valida el sobre MCP. Conservamos las claves originales para la política local.
  const call = CallToolRequestSchema.extend({
    params: CallToolRequestSchema.shape.params.extend({ arguments: z.unknown().optional() }),
  })
  server.setRequestHandler(call, async (req) => run(req.params))
  await server.connect(new StdioServerTransport())
} catch {
  console.error('Inicio no disponible')
  process.exitCode = 2
}
