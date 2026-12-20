import { McpError, ErrorCode } from '@modelcontextprotocol/sdk/types.js'
export const tool = {
  name: 'consultar_orden',
  description: 'Consulta estado y próxima fecha por código exacto de orden.',
  inputSchema: {
    type: 'object',
    required: ['codigo'],
    additionalProperties: false,
    properties: { codigo: { type: 'string', pattern: '^OT-[0-9]{4}$' } },
  },
  annotations: { readOnlyHint: true },
}
export function handle(query) {
  return (params) => {
    if (params.name !== tool.name) throw new McpError(ErrorCode.InvalidParams, 'Herramienta desconocida')
    const r = query(params.arguments)
    return { isError: !!r.error, content: [{ type: 'text', text: r.error ?? JSON.stringify(r) }] }
  }
}
